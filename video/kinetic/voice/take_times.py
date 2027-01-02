"""
A voice made in Google AI Studio under a film whose movements hang on its words (run in video/kinetic):

    python voice/take_times.py twice take.wav

Listens for the words (faster-whisper, its model in ASR), finds their exact beginnings in the sound, fits only the rests
between the sentences (voice/<film>.rests.json: word number, how long the rest after it is; "read": the word times of
this take, read by hand, which are better than what the machine hears) and touches no word. Loud
breaths and laughs in a rest disappear with it. Writes voice/<film>.wav and voice/<film>.words.json.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

film, take = sys.argv[1:3]
SR, LEAD, HOP = 24000, 0.34, 0.005
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
plan = json.loads((HERE / f"{film}.rests.json").read_text())
words, rests = plan["words"].split(), {int(k): v for k, v in plan["rests"].items()}
plain = lambda w: re.sub(r"[^a-z']", "", w.lower().replace("’", "'"))


def sound(path, sr):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def heard(path):
    from faster_whisper import WhisperModel

    m = WhisperModel(os.environ.get("ASR", "/tmp/tts/asr"), device="cpu", compute_type="int8")
    s, _ = m.transcribe(sound(path, 16000), language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, initial_prompt=plan["words"])
    return [[w.word.strip(), w.start, w.end] for a in s for w in a.words]


x = sound(take, SR)
if "read" in plan:  # read off an enlarged picture of the sound: surer than the machine's ear
    rows = [w.split() for w in plan["read"].split("|")]
    got = [[w[0], float(w[1]), float(w[2]) if len(w) > 2 else None] for w in rows]
    for a, b in zip(got, got[1:]):
        a[2] = a[2] or b[1]
else:
    got = heard(take)
if [plain(w[0]) for w in got] != [plain(w) for w in words]:
    print("heard:", " ".join(w[0] for w in got))
    import difflib

    sm = difflib.SequenceMatcher(None, [plain(w) for w in words], [plain(w[0]) for w in got], autojunk=False)
    at = {a + k: b + k for a, b, n in sm.get_matching_blocks() for k in range(n)}
    lost = [words[i] for i in range(len(words)) if i not in at]
    sys.exit(f"not heard: {lost}") if lost else None
    got = [got[at[i]] for i in range(len(words))]

# How loud it is, every 5 ms; speech is what lies 26 dB or less under the loud syllables.
n = int(HOP * SR)
e = np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-12)
e = 20 * np.log10(np.convolve(e, np.hanning(5) / np.hanning(5).sum(), "same") + 1e-9)
loud = np.percentile(e, 95)
on = e > loud - 30


def edge(t, way, far):
    """From about t: the nearest border between rest and speech."""
    k = int(t / HOP)
    for d in range(int(far / HOP)):
        for q in (k + d, k - d):
            if 1 <= q < len(on) - 1 and on[q] != on[q - 1] and on[q] == (way > 0):
                return q * HOP
    return t


for i, w in enumerate(got if "read" not in plan else []):
    if i == 0 or i - 1 in rests:
        w[1] = edge(w[1], 1, 0.35)
    if i in rests or i == len(got) - 1:
        w[2] = edge(w[2], -1, 0.45)

parts, out, now, f = [np.zeros(int(LEAD * SR), np.float32)], [], LEAD, int(0.006 * SR)
first = 0
for i in range(len(got)):
    if i in rests or i == len(got) - 1:
        a, b = max(0.0, got[first][1] - 0.025), min(len(x) / SR, got[i][2] + 0.03)
        p = x[int(a * SR) : int(b * SR)].copy()
        p[:f] *= np.linspace(0, 1, f)
        p[-4 * f :] *= np.linspace(1, 0, 4 * f)
        out += [[words[k], round(now + got[k][1] - a, 3), round(now + got[k][2] - a, 3)] for k in range(first, i + 1)]
        rest = max(0.05, rests.get(i, 0.4) - 0.055)
        parts += [p, np.zeros(int(rest * SR), np.float32)]
        now += len(p) / SR + int(rest * SR) / SR
        first = i + 1
for a, b in zip(out, out[1:]):
    a[2] = min(a[2], b[1])
import soxr

import voice as V

V.TONE = [(230, 0.9, 0.0), (4200, 1.1, 0.0)]  # the voice as it is
V.master(soxr.resample(np.concatenate(parts), SR, 44100).astype(np.float32), HERE / f"{film}.wav")
(HERE / f"{film}.words.json").write_text(json.dumps(out, indent=0))
print(len(out), "words,", round(now, 2), "s, rests in the take:", [(words[i], round(got[i + 1][1] - got[i][2], 2)) for i in rests if i + 1 < len(got)])
print([(i, *w) for i, w in enumerate(out)])
