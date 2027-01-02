"""
The voice Musab made in Google AI Studio, under the film "Don't read this" (run in video/kinetic):

    python voice/play_times.py take.wav

The laughs and the loud breaths are taken out ("she laughs too much"), the rests are fitted to the picture, and no word is
touched. The word times were read off a picture of the sound.
"""
import json
import subprocess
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
# silence, laugh or breath from, to (in the take), and how long the rest is in the film
REST = [(0.37, 1.45, 0.40), (2.43, 4.61, 0.95), (5.56, 7.28, 0.62), (8.95, 9.66, 0.30), (10.35, 10.95, 0.28), (12.18, 12.93, 1.05), (14.40, 15.42, 0.72), (17.96, 18.43, 0.34),
        (20.67, 21.235, 0.34), (22.31, 22.79, 0.22), (24.10, 24.85, 0.46), (26.19, 26.60, 0.34), (28.87, 29.69, 0.62), (29.98, 30.37, 0.20)]
FAST = (7.28, 1.06)  # after the beginning she talks a little faster

x, sr = sf.read(sys.argv[1], dtype="float32")
x = x if x.ndim == 1 else x.mean(1)


def faster(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={FAST[1]}:pitchq=quality:transients=smooth", "-f", "f32le", "-"], input=p.tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()


parts, where, at, now, f = [np.zeros(int(LEAD * sr), np.float32)], [], 0.0, LEAD, int(0.006 * sr)
for a, b, long in [*REST, (len(x) / sr, None, 0.3)]:
    p = x[int(at * sr):int(a * sr)].copy()
    k = 1.0
    if at >= FAST[0] - 0.01:
        p, k = faster(p), len(p)
        k = k / len(p)
    if where:
        p[:f] *= np.linspace(0, 1, f)
    p[-3 * f:] *= np.linspace(1, 0, 3 * f)
    where.append((at, now, k))
    parts += [p, np.zeros(int(long * sr), np.float32)]
    now += len(p) / sr + long
    at = b
y = np.concatenate(parts)


def film(t):
    a, n, k = [w for w in where if w[0] <= t + 0.02][-1]
    return round(n + (t - a) / k, 3)


rows = [w.split() for w in SAID.replace("\n", "").split("|")]
out = [[w[0], film(float(w[1])), film(float(w[2])) if len(w) > 2 else None] for w in rows]
for a, b in zip(out, out[1:]):
    a[2] = a[2] or b[1]
import soxr

V.TONE = [(230, 0.9, 0.0), (4200, 1.1, 0.0)]  # the voice as it is
V.master(soxr.resample(y, sr, 44100).astype(np.float32), Path("voice/play.wav"))
Path("voice/play.words.json").write_text(json.dumps(out, indent=0))
print(len(out), "words,", round(len(y) / sr, 2), "s", [(i, w[0], w[1]) for i, w in enumerate(out)])
