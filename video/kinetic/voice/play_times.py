"""
The voice Musab made in Google AI Studio, under the film "Don't read this" (run in video/kinetic):

    python voice/play_times.py take.wav

Only silence is made shorter or longer, never a breath or the laugh. The word times were read off a picture of the sound.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import voice as V

LEAD = 0.34
SAID = """Hey, .02 .34|don't 1.47|read 1.71|this. 1.96 2.40|Don't 4.63|you 4.88|dare! 5.07 5.50|And 7.30|you're 7.47|still 7.68|here. 8.28 8.92|Okay, 9.68|
fine. 10.02 10.33|But 10.97|don't 11.22|look 11.45|at 11.60|this 11.72|word. 11.90 12.15|You 12.96|looked! 13.40 14.38|See, 15.43 15.85|I 16.22|never 16.43|told 16.74|
you 16.97|what 17.08|this 17.23|is 17.40|about. 17.60 17.95|No 18.46|offer. 18.76 19.50|No 19.70|big 19.92|promise. 20.13 20.68|And 21.25|you 21.40|still 21.52|
stayed, 21.80 22.25|just 22.82|to 23.02|see 23.12|how 23.33|it 23.62|ends. 23.70 24.08|That's 24.87|what 25.17|a 25.32|good 25.40|brand 25.57|does. 25.87 26.18|It 26.62|
makes 26.76|people 27.02|want 27.37|one 27.66|more 28.00|second. 28.33 28.85|Now, 29.71 29.95|imagine 30.40|they 30.76|felt 31.02|that 31.20|about 31.38|yours. 31.58 32.05"""
LAUGH = (5.70, 5.88)
# silence from, to (in the take), and how long it is in the film
REST = [(0.37, 1.45, 0.42), (2.43, 3.17, 0.20), (3.69, 4.12, 0.16), (5.99, 6.43, 0.20), (8.95, 9.66, 0.50), (10.35, 10.95, 0.46), (12.18, 12.93, 1.20), (22.31, 22.79, 0.36),
        (26.195, 26.205, 0.28), (29.98, 30.37, 0.30)]

x, sr = sf.read(sys.argv[1], dtype="float32")
x = x if x.ndim == 1 else x.mean(1)
parts, at, f = [], 0, int(0.006 * sr)
for a, b, long in REST:
    p = x[at:int(a * sr)].copy()
    p[-f:] *= np.linspace(1, 0, f)
    parts += [p, np.zeros(int(long * sr), np.float32)]
    at = int(b * sr)
parts.append(x[at:].copy())
for p in parts[2::2]:
    p[:f] *= np.linspace(0, 1, f)
y = np.concatenate([np.zeros(int(LEAD * sr), np.float32), *parts, np.zeros(int(0.3 * sr), np.float32)])


def film(t):
    return round(LEAD + t + sum(long - (b - a) for a, b, long in REST if t >= b - 0.02), 3)


rows = [w.split() for w in SAID.replace("\n", "").split("|")]
out = [[w[0], film(float(w[1])), film(float(w[2])) if len(w) > 2 else None] for w in rows]
for a, b in zip(out, out[1:]):
    a[2] = a[2] or b[1]
import soxr

V.TONE = [(230, 0.9, 0.0), (4200, 1.1, 0.0)]  # the voice as it is
V.master(soxr.resample(y, sr, 44100).astype(np.float32), Path("voice/play.wav"))
Path("voice/play.words.json").write_text(json.dumps(out, indent=0))
Path("voice/play.extra.json").write_text(json.dumps({"laugh": [film(t) for t in LAUGH]}))
print(len(out), "words,", round(len(y) / sr, 2), "s", [(i, w[0], w[1]) for i, w in enumerate(out)], [film(t) for t in LAUGH])
