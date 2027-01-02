"""
A raw take of people.py becomes the voice of a film: only real silence is cut (breaths stay), tone, loudness, word times.

    WHISPER=<model folder> WHISPER_PYTHON=<python with faster-whisper> python finish.py take.wav outname jobs.json 0.24 [0.18,0.25,...]

The last list says how long each rest may be, one after the other; the script prints where the rests are.
"""
import json, os, sys
from pathlib import Path
ROOT = str(Path(__file__).resolve().parents[1]); sys.path.insert(0, ROOT)
import numpy as np, soundfile as sf
import voice as V
WH = os.environ.get("WHISPER_PYTHON", sys.executable)
TEXT = json.load(open(sys.argv[3]))[0]["text"]
V.TONE = [(230, 0.9, -1.0), (4200, 1.1, 1.5)]
def tight(x, sr, keep, over=0.16, floor=-44, log=[]):
    """Only real silence is cut; a breath or a sigh stays."""
    e, n = V.level(x, sr); e = np.convolve(np.pad(e, 2, "edge"), np.ones(5) / 5, "valid"); q = e < np.percentile(e, 95) + floor; runs, a = [], None
    for i, v in enumerate(np.append(q, False)):
        if v and a is None: a = i
        elif not v and a is not None: runs.append((a, i)); a = None
    parts, at, keep0 = [], 0, keep
    for a, b in runs:
        if a == 0: at = max(0, b * n - int(.02 * sr)); continue
        if b >= len(e): break
        if (b - a) * n / sr < over: continue
        keep = KEEP.pop(0) if KEEP else keep0; log.append((round(a * n / sr, 2), round((b - a) * n / sr, 2), keep)); x1, x2 = a * n + int(keep * .6 * sr), b * n - int(keep * .4 * sr)
        if x2 > x1: parts.append(x[at:x1].copy()); at = x2
        elif x2 < x1 - 200: m = (a + b) * n // 2; parts.append(np.concatenate([x[at:m], np.zeros(x1 - x2, x.dtype)])); at = m  # a longer rest than it was
    end = runs[-1][0] * n + int(.2 * sr) if runs and runs[-1][1] >= len(e) else len(x); parts.append(x[at:end].copy()); f = int(.010 * sr)
    for i, p in enumerate(parts):
        if i: p[:f] *= np.linspace(0, 1, f)
        p[-f:] *= np.linspace(1, 0, f)
    print(log)
    return np.concatenate(parts)
KEEP = [float(v) for v in sys.argv[5].split(",")] if len(sys.argv) > 5 else []
src, out, between = sys.argv[1], sys.argv[2], float(sys.argv[4])
x, sr = sf.read(src, dtype="float32"); x = x if x.ndim == 1 else x.mean(1)
if sr != 44100:
    import soxr; x = soxr.resample(x, sr, 44100); sr = 44100
y = tight(x, sr, between)
y = np.concatenate([np.zeros(int(.10 * sr), np.float32), y.astype(np.float32), np.zeros(int(.3 * sr), np.float32)])
V.master(y, Path(out + ".wav"))
import subprocess
w = json.loads(subprocess.run([WH, "-c", "import sys,json;sys.path.insert(0,sys.argv[3]);import voice as V;print('\\n'+json.dumps(V.times(sys.argv[1],sys.argv[2],sys.argv[4])))", out + ".wav", TEXT, ROOT, os.environ["WHISPER"]], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]); json.dump(w, open(out + ".words.json", "w"), indent=0)
print(out, round(len(y) / sr, 2), " ".join(f"{a}@{b:.2f}" for a, b, _ in w))
