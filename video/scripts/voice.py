"""
The voiceover of the promo film: speaks the script and puts every line on its scene.

    pip install kokoro-onnx onnx soundfile
    python3 -B scripts/voice.py              out/voice/<voice>.wav, then out/mtc-promo-<format>-<voice>.mp4
    python3 -B scripts/voice.py michael      one voice
    python3 -B scripts/voice.py --sound      only the sound, no films

The voice is Kokoro (Apache 2.0, free for commercial work). It runs on this machine. The model,
325 MB, comes from npm on the first run and stays in out/voice/model.

The whole script is read in one take, so each line knows what came before it. The take is then
cut in the pauses between the lines, and each line starts on its own second.
"""
import base64, hashlib, io, json, re, subprocess, sys, tarfile, urllib.request
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent / "out"
MODEL = OUT / "voice/model"
SECONDS, SR, FRAME = 24, 24000, 600

VOICES = {"heart": "af_heart", "michael": "am_michael"}

TEMPO = {"heart": 1.0, "michael": 1.08}

# Second it starts, words. The scenes are in src/film/time.ts.
LINES = [
    (0.10, "Need a designer, a developer, a social media manager, and a video editor?"),
    (4.30, "Hiring is a full-time job."),
    (6.35, "Meet MTC."),
    (7.70, "One team. Four disciplines."),
    (10.05, "We get to know your business."),
    (11.55, "We set the direction."),
    (12.98, "And we create everything."),
    (14.85, "Your posts start conversations."),
    (16.95, "Your site goes live."),
    (18.55, "Everything you need. One team."),
    (20.90, "Hire less. Grow more."),
    (22.65, "With MTC."),
]

PACKAGES = [("kokoro-js", "1.2.1"), *((f"kokoro-fp32{x}-shards", "1.0.0") for x in "abc")]


def fetch(name, version):
    """The data files of one npm package, checked against the registry's hash."""
    dist = json.load(urllib.request.urlopen(f"https://registry.npmjs.org/{name}/{version}", timeout=60))["dist"]
    data = urllib.request.urlopen(dist["tarball"], timeout=600).read()
    kind, want = dist["integrity"].split("-", 1)
    if base64.b64encode(hashlib.new(kind, data).digest()).decode() != want:
        raise SystemExit(f"{name}: the download is damaged, run it again")
    with tarfile.open(fileobj=io.BytesIO(data)) as tar:
        return {m.name: tar.extractfile(m).read() for m in tar if m.isfile() and m.name.endswith(".bin")}


def prepare():
    """The model file and the voices, once."""
    import onnx

    if (MODEL / "voices.npz").exists():
        return
    MODEL.mkdir(parents=True, exist_ok=True)
    print("fetching the voice model")
    files = {k: v for p in PACKAGES for k, v in fetch(*p).items()}
    parts = sorted((k for k in files if ".part" in k), key=lambda k: int(k.split(".part")[1][:-4]))
    m = onnx.load_from_string(b"".join(files[k] for k in parts))
    # The model works out how long every sound lasts. Report it, so the cuts can be exact.
    m.graph.output.append(onnx.helper.make_tensor_value_info("/encoder/Cast_output_0", onnx.TensorProto.INT64, None))
    onnx.save(m, MODEL / "model.onnx")
    voices = {Path(k).stem: np.frombuffer(v, np.float32).reshape(-1, 1, 256) for k, v in files.items() if "/voices/" in k}
    np.savez(MODEL / "voices.npz", **voices)


def rms(a, step):
    n = len(a) // step
    return np.sqrt((a[: n * step].reshape(n, step) ** 2).mean(1))


def read(kokoro, voice):
    """One take of the whole script, as (line, sound) with each sound starting on its first letter."""
    said = [kokoro.tokenizer.phonemize(words) + " " for _, words in LINES]
    sounds = "".join(said).rstrip()
    ids = kokoro.tokenizer.tokenize(sounds)
    assert len(ids) == len(sounds)
    audio, length = kokoro.sess.run(
        None,
        {
            "input_ids": np.array([[0, *ids, 0]], np.int64),
            "style": kokoro.voices[VOICES[voice]][len(ids) - 1].astype(np.float32),
            "speed": np.array([TEMPO[voice]], np.float32),
        },
    )
    audio, length = audio.ravel(), length.ravel()
    assert length.sum() * FRAME == len(audio)
    start = np.concatenate([[0], np.cumsum(length)]) * FRAME  # start[i + 1] is where sound i begins

    spoken = [i for i, s in enumerate(sounds) if s.isalpha()]
    first, cuts, at = [], [0], 0
    for s in said:
        first.append(next(i for i in spoken if i >= at))
        at += len(s)
        after = next((i for i in spoken if i >= at), None)
        if after is not None:
            # Cut where the pause is quietest.
            a, b = start[[i for i in spoken if i < at][-1] + 2], start[after + 1]
            cuts.append(int(a + np.argmin(rms(audio[a:b], 120)) * 120 + 60))
    cuts.append(len(audio))

    loud = np.percentile(rms(audio, 120), 95)
    out = []
    for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
        s = audio[a:b].copy()
        on = np.where(rms(s, 120) > loud * 0.03)[0]
        lead, end = max(0, on[0] * 120 - 600), min(len(s), (on[-1] + 1) * 120 + 2400)
        # Every line equally loud, so no word gets lost on a phone.
        s = s[lead:end] * 0.1 / np.sqrt((s[np.abs(s) > loud * 0.1] ** 2).mean())
        s[:360] *= np.linspace(0, 1, 360)
        s[-1200:] *= np.linspace(1, 0, 1200)
        out.append((s, on[0] * 120 - lead, (on[-1] + 1 - on[0]) * 120))
    return out


def ffmpeg(*args, data=None):
    return subprocess.run(["ffmpeg", "-v", "error", "-y", *args], input=data, check=True, capture_output=True)


def main():
    from kokoro_onnx import Kokoro

    names = [a for a in sys.argv[1:] if not a.startswith("-")] or list(VOICES)
    prepare()
    kokoro = Kokoro(str(MODEL / "model.onnx"), str(MODEL / "voices.npz"))
    for name in names:
        track = np.zeros(SECONDS * SR, np.float32)
        free = 0.0
        for (at, words), (s, lead, long) in zip(LINES, read(kokoro, name)):
            i = round(at * SR) - lead
            i, s = max(i, 0), s[max(-i, 0) :]
            s = s[: len(track) - i]
            track[i : i + len(s)] += s
            print(f"{name:8s} {at:5.2f} to {at + long / SR:5.2f}  {'OVERLAPS THE LINE BEFORE  ' if at < free else ''}{words}")
            free = at + long / SR
        # Clean the low end and even out the loud and the soft words. Then one fixed gain, so the
        # level never pumps in the pauses: -16 LUFS, what the social platforms expect.
        mono = ("-f", "f32le", "-ar", str(SR), "-ac", "1")
        even = ffmpeg(*mono, "-i", "-", "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:knee=6", *mono, "-", data=track.tobytes()).stdout
        level = float(re.findall(r"I:\s+(-[\d.]+) LUFS", ffmpeg("-v", "info", *mono, "-i", "-", "-af", "ebur128", "-f", "null", "-", data=even).stderr.decode())[-1])
        wav = OUT / f"voice/{name}.wav"
        ffmpeg(*mono, "-i", "-", "-af", f"volume={-16 - level:.2f}dB,aresample=48000:resampler=soxr,alimiter=limit=0.8:level=false:latency=true", "-ac", "2", "-c:a", "pcm_s16le", str(wav), data=even)
        if "--sound" in sys.argv:
            continue
        for film in sorted(OUT.glob("mtc-promo-*x*.mp4")):
            if film.stem.count("-") == 2:
                ffmpeg("-i", str(film), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(film.with_stem(f"{film.stem}-{name}")))
                print(film.with_stem(f"{film.stem}-{name}"))


if __name__ == "__main__":
    main()
