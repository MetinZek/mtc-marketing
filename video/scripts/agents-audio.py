"""Synthesize the Unpile launch video's music bed and UI sounds.

Everything is generated from scratch (no samples, no licenses):
  public/agents/music.wav  20 s bed at 120 BPM that follows the story:
                           hook (dark pulse) → problem (tension, hats) →
                           product (kick + brighter chords) → payoff (full) →
                           logo (resolve, ring out)
  public/agents/click.wav  light UI click
  public/agents/key.wav    soft keyboard tick
  public/agents/tick.wav   checkmark chime

Run: python3 scripts/agents-audio.py
"""

import os
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "agents")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

BPM = 120
BEAT = 60 / BPM  # 0.5 s = 30 frames at 60 fps
DUR = 20.0
# Scene boundaries in seconds (frames / 60)
S2, S3, S4, S5 = 160 / 60, 440 / 60, 760 / 60, 1000 / 60


def write(name, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.89  # about -1 dBFS
    data = (x * 32767).astype("<i2").tobytes()
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)


def onepole_lp(x, cutoff):
    """Simple one-pole low-pass; cutoff may be an array (per sample)."""
    cutoff = np.broadcast_to(np.asarray(cutoff, dtype=np.float64), x.shape)
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def hz(note):
    return 440.0 * 2 ** ((note - 69) / 12)


n = int(SR * DUR)
t = np.arange(n) / SR
mix_l = np.zeros(n)
mix_r = np.zeros(n)


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= n:
        return
    sig = sig[: n - i]
    mix_l[i : i + len(sig)] += sig * gain * (1 - max(0, pan))
    mix_r[i : i + len(sig)] += sig * gain * (1 + min(0, pan))


# ---- Pad chords (one per bar = 4 beats = 2 s) ----
# MIDI notes. A minor feel for the problem, lifting to C/G for the product.
PROG = [
    (0.0, [57, 60, 64]),  # Am
    (2.0, [53, 57, 60]),  # F
    (4.0, [57, 60, 64]),  # Am
    (6.0, [53, 57, 60]),  # F
    (8.0, [48, 55, 60, 64]),  # C
    (10.0, [55, 59, 62, 67]),  # G
    (12.0, [57, 60, 64, 69]),  # Am
    (14.0, [53, 57, 60, 65]),  # F
    (16.0, [53, 57, 60, 64]),  # Fmaj7
    (17.0, [48, 55, 60, 64, 67]),  # C (resolve, rings out)
]
for k, (start, notes) in enumerate(PROG):
    end = PROG[k + 1][0] if k + 1 < len(PROG) else DUR
    length = end - start + 0.6
    m = int(length * SR)
    tt = np.arange(m) / SR
    sig = np.zeros(m)
    for note in notes:
        f = hz(note)
        for det in (-0.12, 0.0, 0.11):  # detuned voices
            ff = f * 2 ** (det / 12)
            sig += np.sin(2 * np.pi * ff * tt) + 0.35 * np.sin(2 * np.pi * 2 * ff * tt) + 0.12 * np.sin(2 * np.pi * 3 * ff * tt)
    env = np.minimum(1, tt / 0.35) * np.minimum(1, np.maximum(0, (length - tt) / 0.6))
    bright = 900 if start < S3 else 1800
    sig = onepole_lp(sig * env, bright) / (len(notes) * 3)
    add(sig, start, 0.55)

# ---- Sub bass pulse on every beat ----
for b in np.arange(0, DUR, BEAT):
    root = [c for c in PROG if c[0] <= b][-1][1][0] - 12
    m = int(0.45 * SR)
    tt = np.arange(m) / SR
    sig = np.sin(2 * np.pi * hz(root) * tt) * np.exp(-tt * 6)
    add(sig, b, 0.35 if b < S3 else 0.5)

# ---- Kick from the product scene on ----
def kick():
    m = int(0.35 * SR)
    tt = np.arange(m) / SR
    f = 45 + 110 * np.exp(-tt * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-tt * 9)

for b in np.arange(S3, S5 + 1.0, BEAT):
    add(kick(), b, 0.9)

# ---- Hats: tension from the problem scene, offbeats ----
def hat(decay=40):
    m = int(0.08 * SR)
    tt = np.arange(m) / SR
    x = rng.standard_normal(m)
    x = x - onepole_lp(x, 6000)  # crude high-pass
    return x * np.exp(-tt * decay)

for b in np.arange(S2, S5, BEAT / 2):
    on_beat = abs((b / BEAT) - round(b / BEAT)) < 1e-6
    add(hat(), b, 0.10 if on_beat else 0.16, pan=0.3 if on_beat else -0.3)

# ---- Riser into the product, swell into the payoff ----
for start, length in ((S3 - 1.2, 1.2), (S4 - 1.0, 1.0)):
    m = int(length * SR)
    tt = np.arange(m) / SR
    x = rng.standard_normal(m)
    x = onepole_lp(x, 400 + 5000 * (tt / length) ** 2)
    add(x * (tt / length) ** 2, start, 0.25)

# ---- Logo hit: soft bell on C ----
m = int(3.5 * SR)
tt = np.arange(m) / SR
bell = sum(np.sin(2 * np.pi * hz(72) * r * tt) * a for r, a in ((1, 1), (2.01, 0.4), (3.0, 0.2), (4.2, 0.1))) * np.exp(-tt * 1.4)
add(bell, S5 + 0.25, 0.22)

# Gentle master: soft-clip and fade the very end.
mix = np.stack([mix_l, mix_r], axis=1)
mix = np.tanh(mix * 1.2)
fade = np.minimum(1, np.maximum(0, (DUR - t) / 0.8))[:, None]
write("music.wav", mix * fade)

# ---- UI sounds ----
m = int(0.06 * SR)
tt = np.arange(m) / SR
click = (np.sin(2 * np.pi * 1800 * tt) * 0.6 + np.sin(2 * np.pi * 3400 * tt) * 0.3) * np.exp(-tt * 140)
click[: int(0.002 * SR)] += rng.standard_normal(int(0.002 * SR)) * 0.5
write("click.wav", click)

m = int(0.03 * SR)
tt = np.arange(m) / SR
key = rng.standard_normal(m)
key = (key - onepole_lp(key, 2500)) * np.exp(-tt * 260)
write("key.wav", key)

m = int(0.5 * SR)
tt = np.arange(m) / SR
tick = (np.sin(2 * np.pi * 1568 * tt) + 0.5 * np.sin(2 * np.pi * 2352 * tt) + 0.2 * np.sin(2 * np.pi * 3136 * tt)) * np.exp(-tt * 9)
tick *= np.minimum(1, tt / 0.003)
write("tick.wav", tick)
print("wrote", sorted(os.listdir(OUT)))
