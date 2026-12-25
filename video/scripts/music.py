"""
The music of the promo film: light and warm, far behind the voice, and written for this picture.

    apt install fluidsynth musescore-general-soundfont
    pip install numpy scipy soundfile
    python3 -B scripts/music.py     out/sound/music.wav, which sound.py puts under the voice

Nobody else has a right in it. The notes are our own, and what plays them is free for commercial
work: piano, marimba, harp and strings are MuseScore General (MIT), kick and snap are Sonic Pi's (CC0),
the pad, the pluck and the bass are made here.

120 BPM in C, like the cuts and the effects. The first bar starts on the logo, and that puts Create
and the launch on a first beat too. It tells the story of the picture: four notes for the four empty
chairs, over a chord that stays open. They are the notes the effects play when the hand picks the
four roles. In space they come once more, and now there is a fifth one, the C they were looking for,
on the last click. In between nothing sings, because somebody is speaking: a wide, warm pad that
changes its chord with the scenes, a soft pulse, and strings for the way up.
"""
import struct, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.fft import irfft, rfftfreq
from scipy.signal import resample_poly

from sound import FPS, N, SR, T, band, curve, db, loudness, room
from voice import OUT, fetch

FONT = "/usr/share/sounds/sf3/MuseScore_General_Full.sf3"
DRUMS = OUT / "sound/drums"

STEP = 0.125  # a sixteenth, in seconds
LOGO, LAUNCH, CLOUDS, END, CLICK, OVER = (f / FPS for f in (T.logo, T.launch, T.clouds, T.end, T.end + 135, T.total))
CHAIRS = [f / FPS for f in (32, 74, 116, 158)]
FOUR = (72, 76, 79, 81)
rng = np.random.default_rng(11)

# From when, the bass, the chord of the pad, and the four notes of the pulse.
CHORDS = [
    (0.0, 41, (53, 57, 64, 67, 72), ()),  # F, left open: four empty chairs
    (3.5, 45, (57, 64, 67, 72), ()),  # A minor: a full-time job
    (5.5, 43, (55, 62, 67, 72), ()),  # G, and it wants to go home
    (LOGO, 36, (55, 60, 64, 67, 74), (60, 67, 74, 76)),  # C, the logo
    (9.0, 33, (57, 60, 64, 67, 72), (57, 67, 72, 76)),
    (11.0, 41, (53, 57, 64, 67, 72), (53, 67, 72, 76)),
    (13.0, 43, (55, 59, 62, 67, 71), (55, 67, 71, 74)),
    (15.0, 40, (55, 60, 64, 67, 72), (52, 67, 72, 79)),
    (17.0, 41, (57, 60, 64, 69, 72), (53, 69, 72, 76)),
    (19.0, 45, (57, 64, 67, 72), (57, 67, 72, 76)),
    (21.0, 43, (55, 62, 67, 72), (55, 67, 72, 74)),
    (LAUNCH, 36, (60, 64, 67, 72, 76), (60, 67, 76, 79)),  # C again, the site is live
    (25.0, 35, (59, 62, 67, 74), (59, 67, 74, 79)),
    (CLOUDS, 33, (57, 64, 67, 72, 76), ()),
    (27.25, 40, (55, 62, 67, 71, 74), ()),
    (END, 41, (53, 60, 64, 69, 72), ()),  # the open F of the chairs
    (CLICK, 36, (55, 60, 64, 67, 72), ()),  # and home
]


def until(i):
    return CHORDS[i + 1][0] if i + 1 < len(CHORDS) else OVER + 1


def human(notes, loose=0.004):
    """Nobody plays on the grid, or two notes equally loud."""
    return [(max(0, t + np.clip(rng.normal(0, loose), -2 * loose, 2 * loose)), n, d, int(np.clip(v * rng.uniform(0.93, 1.07), 1, 127))) for t, n, d, v in notes]


def piano():
    """The bass and two notes of every chord, spread a little like a hand does it, and the four notes."""
    notes = []
    for i, (at, low, chord, _) in enumerate(CHORDS):
        loud = 50 if at in (LOGO, LAUNCH, CLICK) else 36
        notes += [(at + 0.014 * k, n, until(i) - at + 0.2, loud - 2 * k) for k, n in enumerate(sorted({low, low + 12, chord[0], chord[-2]}))]
    notes += [(at, n, 1.8, 50 + 2 * k) for k, (at, n) in enumerate(zip(CHAIRS, FOUR))]
    # Evenly up to the click, like the chairs came down.
    notes += [(CLICK - 0.375 * (4 - k), n, 1.6, 48 + 2 * k) for k, n in enumerate(FOUR)]
    return human(notes + [(CLICK, 84, 1.75, 58)], 0.003)


def pulse():
    """Long, long, short: what the marimba and the pluck play together."""
    notes = []
    for at, _, _, cell in CHORDS:
        for step, k, loud in ((0, 0, 1), (3, 2, 0.8), (6, 1, 0.85), (8, 0, 0.92), (11, 3, 0.86), (14, 2, 0.74)):
            if cell and at + step * STEP < CLOUDS - 0.6:
                notes.append((at + step * STEP, cell[k], 0.5, loud * 62))
    return notes


def marimba():
    return human(pulse())


def plucked():
    """Low strings, plucked: the clock of a full-time job. It stops just before the logo."""
    line = (45, 52, 57, 52, 60, 52, 57, 52, 43, 50, 55, 50, 60)
    return human([(3.5 + 0.25 * i, n, 0.3, 42 + 2 * i) for i, n in enumerate(line)])


def harp():
    """Through the clouds, and one slow hand over the strings when space opens."""
    notes = [(CLOUDS + STEP * i, n, 1.2, 36 + 1.6 * i) for i, n in enumerate((57, 60, 64, 67, 69, 72, 76, 79, 81, 84))]
    notes += [(27.25 + STEP * i, n, 1.2, 38 + 1.6 * i) for i, n in enumerate((55, 59, 62, 64, 67, 71, 74, 76, 79, 83))]
    return human(notes + [(END + 0.05 * i, n, 2.2, 48) for i, n in enumerate((53, 60, 64, 69, 72, 76))])


def bells():
    """An octave over the piano, hardly there: the four notes in space, and the C."""
    return human([(CLICK - 0.375 * (4 - k), n + 12, 1, 40) for k, n in enumerate(FOUR)] + [(CLICK, 96, 1.6, 50)], 0.002)


def bowed(line):
    """A bow needs its time: every note comes a little early and ends over the next. One that stays in the chord is not started again."""
    ends, since = {}, {}
    for at, to, *chord in line:
        since = {n: since.get(n, at) for n in chord}
        ends |= {start: to for start in since.items()}
    return [(at - 0.14, n, to - at + 0.3, 72) for (n, at), to in ends.items()]


def violins():
    return bowed(
        [(17.0, 19.0, 69, 72), (19.0, 21.0, 72, 76), (21.0, LAUNCH, 72, 74), (LAUNCH, 24.0, 76), (24.0, 25.0, 79)]
        + [(25.0, CLOUDS, 74, 79), (CLOUDS, 27.25, 76, 81), (27.25, END, 74, 79), (END, CLICK, 72, 76), (CLICK, OVER, 72, 79)]
    )


def cellos():
    return bowed(
        [(17.0, 19.0, 53, 57), (19.0, 21.0, 52, 57), (21.0, LAUNCH, 50, 55), (LAUNCH, 25.0, 48, 55)]
        + [(25.0, CLOUDS, 47, 55), (CLOUDS, 27.25, 45, 52), (27.25, END, 43, 52), (END, CLICK, 41, 48), (CLICK, OVER, 48, 55)]
    )


def shaker():
    """Sixteenths while the work is made, and up into the launch."""
    notes = []
    for i in range(int(10 / STEP)):
        at = 15.0 + STEP * i
        if not 19 <= at < 21:
            loud = (78, 34, 62, 36)[(i + 2) % 4] * np.interp(at, (15, 21, 22.9, 23), (0.8, 0.8, 1.15, 1))
            notes.append((at - 0.02, 82, 0.1, loud))
    return human(notes, 0.003)


# The players: their place in the instrument set, what they play, how loud they are (LUFS, all of them
# measured the same way), from left to right, how much of the hall (dB), and what is cut off below and above.
PLAYERS = {
    "piano": (8, 0, piano, -22, 0, -7, 70, 7000),
    "marimba": (0, 12, marimba, -24, -0.2, -8, 150, 4500),
    "plucked": (40, 45, plucked, -28, 0.15, -9, 80, 3500),
    "harp": (0, 46, harp, -26, 0.25, -6, 150, 7000),
    "bells": (0, 8, bells, -34, -0.2, -4, 500, 9000),
    "violins": (20, 49, violins, -26, -0.15, -5, 220, 6500),
    "cellos": (40, 49, cellos, -26, 0.15, -7, 90, 3500),
    "shaker": (128, 0, shaker, -38, 0.25, -12, 3000, 10000),
}

# Louder and softer on the way, in dB at those seconds.
SHAPE = {
    "violins": ((17, -8), (21, -5), (22.9, 1), (LAUNCH, 2), (27, 2), (END, -1), (CLICK, -2), (OVER, -6)),
    "cellos": ((17, -5), (21, -3), (22.9, 1), (LAUNCH, 1), (END, 0), (OVER, -4)),
}

# The same for all of it: a little more under the full-time job, a little less in the wind and under the last words.
RIDE = ((0, 0), (3.5, 0), (4, 2.5), (6.6, 2.5), (LOGO, 0), (25.4, 0), (CLOUDS, -1.5), (30, -1.5), (30.4, -2.5), (31.9, -2.5), (32.2, -1))


def score(path, bank, program, notes):
    """The notes as a MIDI file, half a millisecond exact."""

    def size(n):
        out = [n & 127]
        while n := n >> 7:
            out.insert(0, n & 127 | 128)
        return bytes(out)

    # A string or a key that is struck again ends its last note first.
    nexts = {n: sorted(t for t, m, *_ in notes if m == n) for _, n, *_ in notes}
    notes = [(t, n, min([d, *(u - t - 0.01 for u in nexts[n] if u > t)]), v) for t, n, d, v in notes]
    on = 9 if bank == 128 else 0
    events = [(0, 0, bytes([0xB0 | on, 0, bank % 128])), (0, 1, bytes([0xC0 | on, program]))]
    for t, n, d, v in notes:
        events += [(round(t * 2000), 3, bytes([0x90 | on, n, v])), (round((t + d) * 2000), 2, bytes([0x80 | on, n, 0]))]
    track, at = b"\0\xff\x51\x03" + (500000).to_bytes(3, "big"), 0
    for t, _, message in sorted(events):
        track, at = track + size(t - at) + message, t
    track += b"\0\xff\x2f\0"
    path.write_bytes(b"MThd" + struct.pack(">IHHH", 6, 0, 1, 1000) + b"MTrk" + struct.pack(">I", len(track)) + track)


def play(bank, program, notes, seconds=OVER):
    """The notes on one instrument, bare."""
    with tempfile.TemporaryDirectory() as tmp:
        midi, wav = Path(tmp) / "notes.mid", Path(tmp) / "notes.wav"
        score(midi, bank, program, notes)
        subprocess.run(["fluidsynth", "-ni", "-q", "-F", str(wav), "-O", "float", "-r", str(SR), "-R", "0", "-C", "0", "-g", "0.6", FONT, str(midi)], check=True, capture_output=True)
        x, _ = sf.read(wav, always_2d=True)
    n = int(seconds * SR)
    return np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]


def pad(dark):
    """
    Every chord as one wide, slowly moving sound. A note is a spectrum in which each overtone is a
    little cloud instead of a line, like twenty players who never quite agree (Paul Nasca's PADsynth).
    Nothing much above `dark`.
    """
    size = 1 << 21
    f = rfftfreq(size, 1 / SR)
    gen = np.random.default_rng(23)

    def tone(n):
        base, spectrum = 440 * 2 ** ((n - 69) / 12), np.zeros(len(f))
        for h in range(1, int(6000 / base) + 1):
            wide = base * h * 0.007 + 0.25
            i, j = np.searchsorted(f, (base * h - 4 * wide, base * h + 4 * wide))
            spectrum[i:j] += np.exp(-(((f[i:j] - base * h) / wide) ** 2)) / np.sqrt(wide) / h / (1 + (base * h / dark) ** 2)
        a, b = (irfft(spectrum * np.exp(2j * np.pi * gen.random(len(f))), size, workers=4)[:N] for _ in range(2))
        return np.stack([a, 0.55 * a + 0.835 * b], 1) / np.sqrt((a**2).mean())

    tones, out, t = {}, np.zeros((N, 2)), np.arange(N) / SR
    for i, (at, _, chord, _) in enumerate(CHORDS):
        come = np.clip((t - at + 0.2) / (1.2 if at == 0 else 0.5), 0, 1)
        go = np.clip((until(i) + 0.35 - t) / 0.6, 0, 1)
        shape = (np.sin(come * np.pi / 2) * np.sin(go * np.pi / 2))[:, None]
        for n in chord:
            if n not in tones:
                tones[n] = tone(n)
            out += tones[n] * shape * 2 ** ((60 - n) / 24)
    return out


def struck(notes, fall, harmonics, attack):
    """Soft tones made of a few overtones, the high ones gone first."""
    out = np.zeros((N, 2))
    for at, n, long, loud in notes:
        i, s = round(at * SR), np.arange(int((long + 0.15) * SR)) / SR
        for side, off in ((0, -2.5), (1, 2.5)):
            x = 2 * np.pi * 440 * 2 ** ((n - 69 + off / 100) / 12) * s
            tone = sum(a * np.exp(-s * (0.4 + 0.6 * h) / fall) * np.sin(h * x) for h, a in enumerate(harmonics, 1))
            tone *= np.clip(s / attack, 0, 1) * np.clip((long + 0.15 - s) / 0.15, 0, 1) * loud
            out[i : i + len(s), side] += tone[: N - i]
    return out


def pluck():
    """The pulse, with an echo that answers on the other side, three sixteenths later."""
    dry = struck(human(pulse()), 0.32, (1, 0.5, 0.22, 0.12, 0.05), 0.005)
    out, echo = dry.copy(), dry
    for sides in ((0.6, 1.2), (1.2, 0.6), (0.6, 1.2)):
        echo = band(np.roll(echo[:, ::-1], round(3 * STEP * SR), 0), 250, 2600) * 0.42
        out += echo * sides
    return out


def bass():
    """Round and soft. It stands under the calm scenes and walks with the kick in between."""
    notes = []
    for i, (at, n, _, cell) in enumerate(CHORDS):
        if cell and at not in (19.0, 25.0):
            notes += [(at, n, 0.62, 1), (at + 6 * STEP, n, 0.18, 0.6), (at + 1.0, n, 0.85, 0.85)]
        else:
            notes.append((at, n, until(i) - at - 0.05, 0.8))
    walk = struck([x for x in notes if x[2] < 1], 1.1, (1, 0.45, 0.16, 0.06), 0.01)
    stand = struck([x for x in notes if x[2] >= 1], 6, (1, 0.35, 0.1), 0.25)
    return walk + stand


def beat():
    """
    A soft heartbeat, one, a small one, three, and fingers that snap on two and four. The heart waits
    while the phone comes close, and beats four to the bar on the way up to the launch.
    """
    if not DRUMS.exists():
        print("fetching the kick and the snap")
        DRUMS.mkdir(parents=True)
        for name, data in fetch("supersonic-scsynth-samples", "0.107.1", ("/bd_fat.flac", "/perc_snap.flac", "/LICENSE")).items():
            (DRUMS / name.rsplit("/", 1)[1]).write_bytes(data)

    def track(name, hits):
        x, sr = sf.read(DRUMS / f"{name}.flac", always_2d=True)
        x, out = resample_poly(x[:, [0, -1]], SR // 300, sr // 300), np.zeros((N, 2))
        for at, gain in hits:
            i = round(at * SR)
            out[i : i + len(x)] += x[: N - i] * db(gain)
        return out

    low = [(LAUNCH + 2, 0)]
    for bar in np.arange(LOGO, LAUNCH + 1, 2):
        if bar == 21:
            low += [(bar + 0.5 * i, -6 + 1.5 * i) for i in range(4)]
        elif bar != 19:
            low += [(bar, 0), (bar + 6 * STEP, -7), (bar + 1, -1.5)]
    high = [(at, rng.uniform(-2, 0)) for at in np.arange(LOGO + 2.5, LAUNCH + 2)]
    return track("bd_fat", low), track("perc_snap", high), low


def breathe(beats):
    """The pad and the strings make a little room for every beat."""
    out, t = np.zeros(N), np.arange(N) / SR
    for at, gain in beats:
        s = t - at
        out = np.maximum(out, np.where(s >= 0, np.clip(s / 0.02, 0, 1) * np.exp(-np.maximum(s - 0.02, 0) / 0.16), 0) * db(gain))
    return db(-3 * out)[:, None]


def lift(chord, at):
    """A chord of the piano played backwards, up to that second."""
    x = play(8, 0, [(0, n, 2.4, 60) for n in chord], 2.6)
    x = room(np.pad(x, ((0, N - len(x)), (0, 0))), 1.8, -4, 6000)[: int(1.6 * SR)][::-1]
    x = x * (np.linspace(0, 1, len(x)) ** 1.5)[:, None]
    x[-240:] *= np.linspace(1, 0, 240)[:, None]
    out, end = np.zeros((N, 2)), round(at * SR)
    out[end - len(x) : end] = x
    return out


def ride(points):
    """The hand on the fader: dB at those seconds."""
    return db(curve([(s * FPS, v) for s, v in points]))[:, None]


def level(x, want):
    """As loud as wanted, in LUFS."""
    x = x / np.abs(x).max() / 2
    return x * db(want - loudness(x))


def place(x, pan):
    left, right = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return x * [left, right] * np.sqrt(2)


def music():
    """Every player at the right level and place, in one hall."""
    with ThreadPoolExecutor(4) as pool:
        parts = {name: pool.submit(play, bank, program, notes()) for name, (bank, program, notes, *_) in PLAYERS.items()}
        lifts = [pool.submit(lift, *a) for a in (((60, 64, 67, 72), LOGO), ((60, 67, 72, 76), LAUNCH), ((60, 64, 69, 72), END))]
    kick, snap, beats = beat()
    air = breathe(beats)
    out = {}
    for name, (_, _, _, loud, pan, wet, below, above) in PLAYERS.items():
        x = band(band(parts[name].result(), below), None, above)
        if name in SHAPE:
            x = x * ride(SHAPE[name]) * air
        out[name] = room(place(level(x, loud), pan), 2.2, wet, 6000)
    # The pad opens up on the way to the launch, and is dark again in space.
    bright = curve([(s * FPS, v) for s, v in ((0, 0.1), (6.9, 0.35), (LOGO, 0.5), (15, 0.5), (21, 0.55), (22.9, 1), (CLOUDS, 1), (END, 0.5), (OVER, 0.3))])[:, None]
    x = level(pad(500), -20) * (1 - 0.5 * bright) + level(pad(1900), -20) * bright
    out["pad"] = room(level(band(x, 130) * air, -24), 2.2, -8, 5000)
    out["pluck"] = room(level(band(pluck(), 150, 5000), -24), 2.2, -9, 6000)
    out["bass"] = level(band(bass(), 34), -23)
    out["kick"] = level(kick, -24)
    out["snap"] = room(level(band(snap, 500, 4500), -39), 1.2, -3, 5000)
    out["lift"] = level(band(sum(l.result() for l in lifts), 250), -32)
    return out


def main():
    if not Path(FONT).exists():
        raise SystemExit("The orchestra is missing: apt install fluidsynth musescore-general-soundfont")
    parts = music()
    for name, x in parts.items():
        print(f"{name:10s} {loudness(x):6.1f} LUFS, peak {20 * np.log10(np.abs(x).max()):.1f} dB")
    mix = sum(parts.values()) * ride(RIDE)
    # Some air on top, and the last chord rings out with the picture.
    mix += 0.45 * band(mix, 1800)
    mix[-SR // 2 :] *= np.cos(np.linspace(0, np.pi / 2, SR // 2))[:, None]
    mix *= db(-20 - loudness(mix))
    wav = OUT / "sound/music.wav"
    sf.write(wav, mix, SR, "PCM_24")
    print(f"{wav}  peak {20 * np.log10(np.abs(mix).max()):.1f} dB")


if __name__ == "__main__":
    main()
