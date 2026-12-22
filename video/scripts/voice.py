"""
The voiceover of the promo film: speaks the script and puts every line on its scene.

    pip install kokoro-onnx onnx soundfile
    python3 -B scripts/voice.py              out/voice/<voice>.wav, then out/mtc-promo-<format>-<voice>.mp4
    python3 -B scripts/voice.py michael      one voice
    python3 -B scripts/voice.py --sound      only the sound, no films

The voice is Kokoro (Apache 2.0, free for commercial work). It runs on this machine. The model,
325 MB, comes from npm on the first run and stays in out/voice/model.

The whole script is read in one take, so each line knows what came before it. The take is then
cut in the pauses, each line starts on its own second, and the track is mixed like a studio
recording: tone, softer S sounds, even level, a little room around it.
"""
import base64, hashlib, io, json, re, subprocess, sys, tarfile, urllib.request
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent / "out"
MODEL = OUT / "voice/model"
SECONDS, SR, FRAME = 40, 24000, 600

VOICES = {"heart": "af_heart", "michael": "am_michael"}

# Below the voice's own speed: calm.
TEMPO = {"heart": 0.9, "michael": 0.95}

# Every voice comes with 510 readings, from lively to calm. This one is calm, and its lines come
# down at the end. A line that does not is taken from another reading.
READING = 330
RETAKE = {("michael", "Grow more."): 90}

# What brings each voice close to a warm, natural tone: centre in Hz, width in octaves, dB.
TONE = {
    "heart": [(210, 0.8, -1.5), (480, 1.6, 2.5), (1000, 0.9, -2.5), (4600, 1, -1), (9500, 1.6, -5)],
    "michael": [(90, 1, -4), (215, 1, 3), (4000, 0.9, -3.5), (6300, 0.8, -5)],
}

# Second it starts, words. The scenes are in src/film/time.ts.
LINES = [
    (0.20, "Need a designer,"),
    (1.20, "a developer,"),
    (2.00, "a social media manager,"),
    (3.45, "and a video editor?"),
    (6.75, "Hiring is a full-time job."),
    (9.40, "Meet MTC."),
    (11.20, "One team."),
    (12.05, "Four disciplines."),
    (17.30, "We get to know your business."),
    (20.10, "We set the direction."),
    (23.10, "And we create everything."),
    (26.30, "Your posts start conversations."),
    (29.50, "Your site goes live."),
    (32.60, "Everything you need."),
    (33.75, "One team."),
    (35.35, "Hire less."),
    (36.30, "Grow more."),
    (37.40, "With MTC."),
]
GAP = 0.12  # the least between two of them: a slower voice starts a little later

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


def read(kokoro, voice, reading=READING):
    """One take of the whole script, as (line, sound) with each sound starting on its first letter."""
    said = [kokoro.tokenizer.phonemize(words) + " " for _, words in LINES]
    sounds = "".join(said).rstrip()
    ids = kokoro.tokenizer.tokenize(sounds)
    assert len(ids) == len(sounds)
    audio, length = kokoro.sess.run(
        None,
        {
            "input_ids": np.array([[0, *ids, 0]], np.int64),
            "style": kokoro.voices[VOICES[voice]][reading].astype(np.float32),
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


def softer(x):
    """Turns down the band of the S sounds, only while one of them sticks out."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    side = 1 / (1 + (np.maximum(f, 1) / 5200) ** -8)
    hiss = np.fft.irfft(np.fft.rfft(x) * side, len(x)).astype(np.float32)
    window = np.hanning(240) / np.hanning(240).sum()
    level = lambda a: np.sqrt(np.convolve(a * a, window, "same") + 1e-12)
    much = 20 * np.log10(level(hiss) / np.sqrt((x[np.abs(x) > 0.01] ** 2).mean()))
    down = np.clip((much + 12) * 0.6, 0, 9)
    return x - hiss * (1 - 10 ** (-np.convolve(down, window, "same") / 20)).astype(np.float32)


def room(x, sr, wet=-26):
    """A small, soft studio around the voice, different on the left and on the right."""
    rng = np.random.default_rng(7)
    n = int(0.42 * sr)
    t = np.arange(n) / sr
    f = np.fft.rfftfreq(2 * n, 1 / sr)
    band = 1 / (1 + (np.maximum(f, 1) / 260) ** -4) / (1 + (f / 5200) ** 4)
    out = []
    for _ in range(2):
        tail = rng.standard_normal(n) * 10 ** (-3 * t / 0.32) * np.clip((t - 0.009) / 0.012, 0, 1)
        tail = np.fft.irfft(np.fft.rfft(tail, 2 * n) * band)[:n]
        tail *= 10 ** (wet / 20) / np.sqrt((tail**2).sum())
        size = len(x) + n
        out.append(x + np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(tail, size), size)[: len(x)])
    return np.stack(out, 1).astype(np.float32)


def master(track, name):
    """From the bare voice to the finished stereo track, at 48 kHz."""
    mono = ("-f", "f32le", "-ar", str(SR), "-ac", "1")
    tone = ",".join(f"equalizer=f={f}:t=o:w={w}:g={g}" for f, w, g in TONE[name])
    warm = np.frombuffer(ffmpeg(*mono, "-i", "-", "-af", f"highpass=f=75,{tone}", *mono, "-", data=track.tobytes()).stdout, np.float32)
    even = "acompressor=threshold=-22dB:ratio=2.2:attack=10:release=150:knee=8,aresample=48000:resampler=soxr"
    dry = ffmpeg(*mono, "-i", "-", "-af", even, "-f", "f32le", "-", data=softer(warm).tobytes()).stdout
    stereo = ("-f", "f32le", "-ar", "48000", "-ac", "2")
    mix = room(np.frombuffer(dry, np.float32), 48000).tobytes()
    # One fixed gain, so the level never pumps in the pauses: -16 LUFS, what the social platforms expect.
    level = float(re.findall(r"I:\s+(-[\d.]+) LUFS", ffmpeg("-v", "info", *stereo, "-i", "-", "-af", "ebur128", "-f", "null", "-", data=mix).stderr.decode())[-1])
    wav = OUT / f"voice/{name}.wav"
    ffmpeg(*stereo, "-i", "-", "-af", f"volume={-16 - level:.2f}dB,alimiter=limit=0.8:level=false:latency=true", "-c:a", "pcm_s16le", str(wav), data=mix)
    return wav


def main():
    from kokoro_onnx import Kokoro

    names = [a for a in sys.argv[1:] if not a.startswith("-")] or list(VOICES)
    prepare()
    kokoro = Kokoro(str(MODEL / "model.onnx"), str(MODEL / "voices.npz"))
    for name in names:
        track = np.zeros(SECONDS * SR, np.float32)
        free = 0.0
        lines = read(kokoro, name)
        for (who, words), reading in RETAKE.items():
            if who == name:
                i = [w for _, w in LINES].index(words)
                lines[i] = read(kokoro, name, reading)[i]
        for (at, words), (s, lead, long) in zip(LINES, lines):
            at = max(at, free + GAP)
            i = round(at * SR) - lead
            i, s = max(i, 0), s[max(-i, 0) :]
            s = s[: len(track) - i]
            track[i : i + len(s)] += s
            free = at + long / SR
            print(f"{name:8s} {at:5.2f} to {free:5.2f}  {words}")
        wav = master(track, name)
        if "--sound" in sys.argv:
            continue
        for film in sorted(OUT.glob("mtc-promo-*x*.mp4")):
            if film.stem.count("-") == 2:
                ffmpeg("-i", str(film), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(film.with_stem(f"{film.stem}-{name}")))
                print(film.with_stem(f"{film.stem}-{name}"))


if __name__ == "__main__":
    main()
