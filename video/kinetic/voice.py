"""
The voice of a film, and the moment every single word is said.

    python3 -B voice.py stop              reads voice/stop.json, writes voice/stop.wav and voice/stop.words.json
    python3 -B voice.py stop --takes 20   reads every part that many times into out/voice/stop/, to choose from

voice/<film>.json:

    {"mix": {"F2": 0.5, "F3": 0.5}, "speed": 1.0, "rest": [0.08, 0.13], "say": [["Okay, picture this! ...", 1], ["And that tiny moment? ...", 16]]}

mix is the voice: our own, made of two of the model's voices. Feeling comes from the text: write as people talk
("oh, it meets one that doesn't!"), with exclamation and question marks. Every part of "say" is read in one
breath, the number behind it is which reading (the seed). Up to 300 letters a part: in longer ones the model
leaves words out. Then the rests are cut: "rest" is how long the voice may be silent inside a sentence and
between two, in seconds. So it never stops talking.

Model: Supertonic 3 (Supertone, OpenRAIL-M, code MIT), fetched once. The word times come from Whisper, so run
it with a Python that has onnxruntime and faster-whisper.
"""
import hashlib
import json
import re
import subprocess
import sys
import tarfile
import urllib.request
from difflib import SequenceMatcher
from pathlib import Path
from unicodedata import normalize

import numpy as np

HERE = Path(__file__).resolve().parent
OUT = HERE / "out/voice"
SR = 44100
PACK = "sherpa-onnx-supertonic-3-tts-int8-2026-05-11"
URL = f"https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/{PACK}.tar.bz2"
SUM = "82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427"
VOICES = ["F1", "F2", "F3", "F4", "F5", "M1", "M2", "M3", "M4", "M5"]
# What the model's voice lacks next to a person in front of a good microphone.
TONE = [(230, 0.9, -1.5), (1150, 1.0, -2.0), (4600, 1.1, 6.0), (8600, 1.2, -3.0)]


def ffmpeg(*args, data=None):
    return subprocess.run(["ffmpeg", "-v", "error", "-y", *args], input=data, capture_output=True, check=True)


def model():
    folder = OUT / "model" / PACK
    if not folder.exists():
        folder.parent.mkdir(parents=True, exist_ok=True)
        pack = folder.parent / "pack.tar.bz2"
        urllib.request.urlretrieve(URL, pack)
        if hashlib.sha256(pack.read_bytes()).hexdigest() != SUM:
            raise SystemExit("the voice model is not the file it should be")
        with tarfile.open(pack) as t:
            t.extractall(folder.parent, filter="data")
        pack.unlink()
    return folder


class Reader:
    def __init__(self, threads=2):
        import onnxruntime as ort

        d, o = model(), ort.SessionOptions()
        o.intra_op_num_threads, o.inter_op_num_threads = threads, 1
        self.part = {n: ort.InferenceSession(str(d / f"{n}.int8.onnx"), o, providers=["CPUExecutionProvider"])
                     for n in ("duration_predictor", "text_encoder", "vector_estimator", "vocoder")}
        self.index = np.frombuffer((d / "unicode_indexer.bin").read_bytes(), np.int32)
        v = np.frombuffer((d / "voice.bin").read_bytes()[48:], np.float32)
        self.colour, self.pace = v[: 10 * 50 * 256].reshape(10, 50, 256), v[10 * 50 * 256 :].reshape(10, 8, 16)

    def run(self, name, **feed):
        return self.part[name].run(None, feed)[0]

    def __call__(self, text, mix, seed=1, steps=10, speed=1.12):
        text = re.sub(r"\s+", " ", normalize("NFKD", text).replace("\u2019", "'").replace("\u2014", "-")).strip()
        ids = np.array([[self.index[ord(ch)] for ch in f"<en>{text}</en>"]], np.int64)
        w = np.array([mix.get(v, 0) for v in VOICES], np.float32)
        colour, pace = np.tensordot(w, self.colour, 1)[None], np.tensordot(w, self.pace, 1)[None]
        mask = np.ones((1, 1, ids.shape[1]), np.float32)
        seconds = float(self.run("duration_predictor", text_ids=ids, style_dp=pace, text_mask=mask)[0]) / speed
        words = self.run("text_encoder", text_ids=ids, style_ttl=colour, text_mask=mask)
        n = int(np.ceil(seconds * SR / 3072))
        x = np.random.default_rng(seed).standard_normal((1, 144, n)).astype(np.float32)
        for k in range(steps):
            x = self.run("vector_estimator", noisy_latent=x, text_emb=words, style_ttl=colour, latent_mask=np.ones((1, 1, n), np.float32),
                         text_mask=mask, current_step=np.array([k], np.float32), total_step=np.array([steps], np.float32))
        return self.run("vocoder", latent=x).reshape(-1)


def level(x, sr, step=0.005):
    n = int(sr * step)
    k = len(x) // n
    return 20 * np.log10(np.sqrt((x[: k * n].reshape(k, n) ** 2).mean(1)) + 1e-7), n


def tight(x, inside, between):
    """Cuts the rests: nothing of a word is touched, only the silence between two."""
    e, n = level(x, SR)
    e = np.convolve(np.pad(e, 2, "edge"), np.ones(5) / 5, "valid")
    quiet = e < np.percentile(e, 95) - 30
    runs, a = [], None
    for i, q in enumerate(np.append(quiet, False)):
        if q and a is None:
            a = i
        elif not q and a is not None:
            if runs and a - runs[-1][1] < 6:  # a click or a breath in the middle of a rest
                a = runs.pop()[0]
            runs.append((a, i))
            a = None
    first = runs[0][1] if quiet[0] else 0
    last = runs[-1][0] if quiet[-1] else len(e)
    parts, at = [], max(0, first * n - int(0.02 * SR))
    for a, b in runs:
        long = (b - a) * n / SR
        if a <= first or b >= last or long < 0.125:
            continue
        keep = between if long > 0.3 else inside
        # A little more of the rest stays behind the word than before the next one: the word may ring out.
        x1, x2 = a * n + int(keep * 0.62 * SR), b * n - int(keep * 0.38 * SR)
        if x2 > x1:
            parts.append(x[at:x1].copy())
            at = x2
    parts.append(x[at : min(len(x), last * n + int(0.25 * SR))].copy())
    f = int(0.012 * SR)
    for i, p in enumerate(parts):
        if i:
            p[:f] *= np.linspace(0, 1, f)
        if i < len(parts) - 1:
            p[-f:] *= np.linspace(1, 0, f)
    return np.concatenate(parts)


def softer(x, sr):
    """Turns down the band of the S sounds, only while one of them sticks out."""
    f = np.fft.rfftfreq(len(x), 1 / sr)
    side = 1 / (1 + (np.maximum(f, 1) / 5600) ** -8)
    hiss = np.fft.irfft(np.fft.rfft(x) * side, len(x)).astype(np.float32)
    w = np.hanning(int(sr / 100))
    w /= w.sum()
    loud = lambda a: np.sqrt(np.convolve(a * a, w, "same") + 1e-12)
    much = 20 * np.log10(loud(hiss) / np.sqrt((x[np.abs(x) > 0.02 * np.abs(x).max()] ** 2).mean()))
    down = np.clip((much + 9) * 0.6, 0, 8)
    return x - hiss * (1 - 10 ** (-np.convolve(down, w, "same") / 20)).astype(np.float32)


def room(x, sr, wet=-25):
    """A small, soft room around the voice, different on the left and on the right."""
    rng = np.random.default_rng(7)
    n = int(0.42 * sr)
    t, f = np.arange(n) / sr, np.fft.rfftfreq(2 * n, 1 / sr)
    band = 1 / (1 + (np.maximum(f, 1) / 260) ** -4) / (1 + (f / 5200) ** 4)
    out = []
    for _ in range(2):
        tail = rng.standard_normal(n) * 10 ** (-3 * t / 0.30) * np.clip((t - 0.009) / 0.012, 0, 1)
        tail = np.fft.irfft(np.fft.rfft(tail, 2 * n) * band)[:n]
        tail *= 10 ** (wet / 20) / np.sqrt((tail**2).sum())
        size = len(x) + n
        out.append(x + np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(tail, size), size)[: len(x)])
    return np.stack(out, 1).astype(np.float32)


def master(x, path):
    """From the bare voice to the finished stereo track: 48 kHz, -16 LUFS, what the social platforms expect."""
    mono, stereo = ("-f", "f32le", "-ar", str(SR), "-ac", "1"), ("-f", "f32le", "-ar", "48000", "-ac", "2")
    x = x * 0.1 / np.sqrt((x[np.abs(x) > np.percentile(np.abs(x), 70)] ** 2).mean())
    tone = ",".join(f"equalizer=f={f}:t=o:w={w}:g={g}" for f, w, g in TONE)
    warm = np.frombuffer(ffmpeg(*mono, "-i", "-", "-af", f"highpass=f=80,{tone}", *mono, "-", data=x.astype(np.float32).tobytes()).stdout, np.float32)
    even = "acompressor=threshold=-22dB:ratio=2.2:attack=10:release=150:knee=8,aresample=48000:resampler=soxr"
    dry = ffmpeg(*mono, "-i", "-", "-af", even, "-f", "f32le", "-", data=softer(warm, SR).tobytes()).stdout
    mix = room(np.frombuffer(dry, np.float32), 48000).tobytes()
    loud = subprocess.run(["ffmpeg", "-v", "info", *stereo, "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=mix, capture_output=True).stderr.decode()
    gain = -16 - float(re.findall(r"I:\s+(-[\d.]+) LUFS", loud)[-1])
    ffmpeg(*stereo, "-i", "-", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.8:level=false:latency=true", "-c:a", "pcm_s16le", str(path), data=mix)


def times(wav, text, whisper):
    """[word, from, to] for every word of the text, in seconds."""
    from faster_whisper import WhisperModel

    x = np.frombuffer(ffmpeg("-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "f32le", "-").stdout, np.float32).copy()
    said, _ = WhisperModel(whisper, device="cpu", compute_type="int8").transcribe(x, language="en", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    heard = [(w.word, w.start, w.end) for s in said for w in s.words]
    plain = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
    want = text.replace("M T C", "MTC").split()
    a, b = [plain(w) for w in want], [plain(w[0]) for w in heard]
    got = [None] * len(want)
    for tag, i1, i2, j1, j2 in SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == "equal" or i2 - i1 == j2 - j1:
            for i, j in zip(range(i1, i2), range(j1, j2)):
                got[i] = heard[j][1:]
        elif j2 > j1:
            x1, x2 = heard[j1][1], heard[j2 - 1][2]
            for i in range(i1, i2):
                got[i] = (x1 + (x2 - x1) * (i - i1) / (i2 - i1), x1 + (x2 - x1) * (i - i1 + 1) / (i2 - i1))
        if tag != "equal":
            print("  heard", [h[0] for h in heard[j1:j2]], "for", want[i1:i2])
    if None in got:
        raise SystemExit(f"not heard: {[w for w, g in zip(want, got) if g is None]}")
    # Whisper lets a word begin in the silence before it: the sound says where it really begins.
    e, n = level(x, 16000)
    on = e > np.percentile(e, 95) - 30
    out = []
    for w, (s, t) in zip(want, got):
        i, j = int(s * 200), max(int(s * 200) + 1, int((s + t) * 100))
        if i < len(on) and not on[i] and on[i:j].any():
            s = (i + int(np.argmax(on[i:j]))) / 200
        out.append([w, round(s, 3), round(max(t, s + 0.05), 3)])
    return out


def main():
    film, *rest = sys.argv[1:]
    script = json.loads((HERE / f"voice/{film}.json").read_text())
    how = {k: script[k] for k in ("mix", "speed", "steps") if k in script}
    read = Reader(4)
    if "--takes" in rest:
        import soundfile as sf

        for part, (text, _) in enumerate(script["say"]):
            (OUT / f"{film}-{part}").mkdir(parents=True, exist_ok=True)
            for seed in range(1, int(rest[1]) + 1):
                sf.write(OUT / f"{film}-{part}/{seed:02d}.wav", read(text, seed=seed, **how), SR)
        return
    inside, between = script.get("rest", (0.08, 0.13))
    x = [np.zeros(int(script.get("at", 0.1) * SR), np.float32)]
    for text, seed in script["say"]:
        y = read(text, seed=seed, **how)
        y = y / np.sqrt((y[np.abs(y) > np.percentile(np.abs(y), 70)] ** 2).mean())
        x += [tight(y, inside, between)]
    for a, b in zip(x[1:], x[2:]):  # the end of a part rings out, then the next one begins at once
        a[-int(0.05 * SR) :] *= np.linspace(1, 0, int(0.05 * SR))
    x[-1] = np.concatenate([x[-1], np.zeros(int(0.5 * SR), np.float32)])
    x = np.concatenate([x[0], *(p[: len(p) - int((0.25 - between * 0.62) * SR)] if i < len(x) - 2 else p for i, p in enumerate(x[1:]))])
    wav = HERE / f"voice/{film}.wav"
    master(x, wav)
    words = times(wav, " ".join(p for p, _ in script["say"]), script.get("whisper", "small.en"))
    (HERE / f"voice/{film}.words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0))
    print(film, f"{len(x) / SR:.2f} s")
    print("  " + "  ".join(f"{w} {a:.2f}" for w, a, _ in words))


if __name__ == "__main__":
    main()
