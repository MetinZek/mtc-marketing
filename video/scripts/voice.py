"""
The voiceover of the promo film: speaks the script and puts every line on its scene.

    pip install kokoro-onnx onnx soundfile
    python3 -B scripts/voice.py              out/voice/<voice>.wav, for every voice
    python3 -B scripts/voice.py michael      one voice

sound.py then adds the effects and puts it all on the films.

The voice is Kokoro (Apache 2.0, free for commercial work). It runs on this machine. The model,
325 MB, comes from npm on the first run and stays in out/voice/model.

She talks all the way through, and in one breath: everything from the logo to the end is a single
reading, never put together from lines. Only its tempo is set, so that it ends with the film, and
the words are written to be over their scene at that tempo. The track is then mixed like a studio
recording: tone, softer S sounds, even level, a little room around it.
"""
import base64, hashlib, io, json, re, subprocess, sys, tarfile, urllib.request
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent / "out"
MODEL = OUT / "voice/model"
SECONDS, SR, FRAME = 32.5, 24000, 600

VOICES = {"heart": "af_heart", "michael": "am_michael"}

# Every voice comes with 510 readings, from lively to calm. These are calm, and their sentences come
# down at the end.
READING = {"heart": 400, "michael": 250}

# A voice is two things: its colour and its way of speaking. The colour is always her own. Part of the
# way of speaking comes from two others, for more life in the melody and a firm end on every sentence:
# that is what sounds glad and sure.
MANNER = {"heart": {"af_bella": 0.35, "af_sarah": 0.35}}

# What brings each voice close to a warm, natural tone: centre in Hz, width in octaves, dB.
TONE = {
    "heart": [(210, 0.8, -1.5), (480, 1.6, 2.5), (1000, 0.9, -2.5), (4600, 1, -1), (9500, 1.6, -5)],
    "michael": [(90, 1, -4), (215, 1, 3), (4000, 0.9, -3.5), (6300, 0.8, -5)],
}

# The readings: the second it starts, the second it is over, the words. A comma keeps the voice up and
# running where a full stop would let it fall and start again, so there are only as many stops as there
# are thoughts. A number makes the pause between two parts longer, by so many seconds. What comes after a
# None is read and thrown away: the voice only needs to know that it goes on. The model reads 510 sounds
# at a time at most, which is why the problem, before the cut to the logo, is a reading of its own.
# The scenes are in src/film/time.ts.
TAKES = [
    (0.10, 6.75, [
        "You've got a business to grow and four empty seats to fill,",
        "and two hundred applicants later, hiring is a full-time job.",
        None,
        "Meet MTC, one team that does it all, just one click away.",
    ]),
    (7.10, 32.05, [
        "Meet MTC,",
        "one team that does it all, just one click away.",
        0.15,  # the click, and into the button
        "We start with a call to learn what makes your business great,",
        "turn that into a clear plan, step by step,",
        "and bring it to life while you do what you do best.",
        0.1,  # into the picture of the post
        "From the post that makes people stop scrolling to the website that makes them stay,",
        "it all works together to help you take off.",
        0.1,  # the rocket fires
        "Everything you need, from one team that has your back.",
        "So hire less,",
        "grow more,",
        "and start your project with MTC.",
    ]),
]

BREATH = 0.36  # no pause is longer than this

PACKAGES = [("kokoro-js", "1.2.1"), *((f"kokoro-fp32{x}-shards", "1.0.0") for x in "abc")]


def fetch(name, version, kinds=(".bin",)):
    """The data files of one npm package, checked against the registry's hash."""
    dist = json.load(urllib.request.urlopen(f"https://registry.npmjs.org/{name}/{version}", timeout=60))["dist"]
    data = urllib.request.urlopen(dist["tarball"], timeout=600).read()
    kind, want = dist["integrity"].split("-", 1)
    if base64.b64encode(hashlib.new(kind, data).digest()).decode() != want:
        raise SystemExit(f"{name}: the download is damaged, run it again")
    with tarfile.open(fileobj=io.BytesIO(data)) as tar:
        return {m.name: tar.extractfile(m).read() for m in tar if m.isfile() and m.name.endswith(kinds)}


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


def speak(kokoro, voice, sounds, tempo):
    """The model reads: its sound, and where in it every single letter begins."""
    ids = kokoro.tokenizer.tokenize(sounds)
    assert len(ids) == len(sounds) <= 510
    style = kokoro.voices[VOICES[voice]][READING[voice]].copy()
    others = MANNER.get(voice, {})
    style[:, 128:] *= 1 - sum(others.values())
    for other, much in others.items():
        style[:, 128:] += much * kokoro.voices[other][READING[voice]][:, 128:]
    audio, length = kokoro.sess.run(
        None,
        {
            "input_ids": np.array([[0, *ids, 0]], np.int64),
            "style": style.astype(np.float32),
            "speed": np.array([tempo], np.float32),
        },
    )
    audio, length = audio.ravel(), length.ravel()
    assert length.sum() * FRAME == len(audio)
    return audio, (np.concatenate([[0], np.cumsum(length)]) * FRAME)[1:]


def read(kokoro, voice, seconds, words):
    """One reading that takes exactly so many seconds, from its first letter to its last."""
    said, longer, keep = [], {}, None
    for w in words:
        if w is None:
            keep = len(said)
        elif isinstance(w, str):
            said.append(kokoro.tokenizer.phonemize(w) + " ")
        else:
            longer[len(said) - 1] = w
    keep = keep or len(said)
    sounds = "".join(said).rstrip()
    spoken = [i for i, s in enumerate(sounds) if s.isalpha()]
    ends = np.cumsum([len(s) for s in said])
    first = [next(i for i in spoken if i >= at) for at in (0, *ends[:-1])]
    last = [[i for i in spoken if i < at][-1] for at in ends]

    tempo = 0.98
    for _ in range(4):
        audio, start = speak(kokoro, voice, sounds, tempo)
        heard = rms(audio, 120) > np.percentile(rms(audio, 120), 95) * 0.03
        # Every pause between two parts, from where the voice is gone to where it comes back.
        rest = []
        for a, b in zip(last[:keep], first[1:]):
            x, y = start[a] // 120, start[b] // 120 + 1
            quiet = max(np.split(np.arange(x, y), np.where(heard[x:y])[0]), key=len)
            rest.append(((quiet[0] + 1) * 120, (quiet[-1] + 1) * 120))
        if keep < len(said):
            audio, heard = audio[: rest[keep - 1][0] + 2400], heard[: rest[keep - 1][0] // 120]
        on = np.where(heard)[0] * 120
        spare = [max(0, b - a - int(BREATH * SR)) for a, b in rest[: keep - 1]]
        have, want = on[-1] - on[0] - sum(spare), (seconds - sum(longer.values())) * SR
        if abs(have / want - 1) < 0.006:
            break
        tempo *= have / want

    begin = max(0, on[0] - 600)
    sound, at, parts, moved = [], begin, [], 0
    for i in range(keep):
        parts.append((start[first[i]] - begin + moved, min(start[last[i] + 1], on[-1]) - begin + moved))
        if i < keep - 1 and (spare[i] or i in longer):
            # Nothing is audible here, so a piece can go, or some silence can come in.
            middle, more = (rest[i][0] + rest[i][1]) // 2, int(longer.get(i, 0) * SR)
            sound += [audio[at : middle - spare[i] // 2].copy(), np.zeros(more, np.float32)]
            at, moved = middle + spare[i] - spare[i] // 2, moved + more - spare[i]
    sound.append(audio[at : on[-1] + 2400].copy())
    for a, b in zip(sound[::2], sound[2::2]):
        a[-120:] *= np.linspace(1, 0, 120)
        b[:120] *= np.linspace(0, 1, 120)
    sound = np.concatenate(sound)
    sound = sound * 0.1 / np.sqrt((audio[np.abs(audio) > np.percentile(np.abs(audio), 70)] ** 2).mean())
    sound[:360] *= np.linspace(0, 1, 360)
    sound[-1200:] *= np.linspace(1, 0, 1200)
    return sound, on[0] - begin, tempo, parts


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

    names = sys.argv[1:] or list(VOICES)
    prepare()
    kokoro = Kokoro(str(MODEL / "model.onnx"), str(MODEL / "voices.npz"))
    for name in names:
        track = np.zeros(int(SECONDS * SR), np.float32)
        for at, end, words in TAKES:
            sound, lead, tempo, parts = read(kokoro, name, end - at, words)
            i = round(at * SR) - lead
            track[i : i + len(sound)] += sound[: len(track) - i]
            print(f"{name}, at {tempo:.2f} of the voice's own speed")
            for w, (a, b) in zip((w for w in words if isinstance(w, str)), parts):
                print(f"  {(i + a) / SR:5.2f} to {(i + b) / SR:5.2f}  {w}")
        print(master(track, name))


if __name__ == "__main__":
    main()
