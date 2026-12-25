"""
The music of the promo film: a fast beat without a melody, far behind the voice and cut to this picture.

    pip install numpy scipy soundfile
    python3 -B scripts/music.py     out/sound/music.wav, which sound.py puts under the voice

Drums and one low note, nothing that sings. 120 BPM, because the cuts are on that grid, and the pace
is in the sixteenths, which hardly ever stand still. What makes it the music of this film is where it
changes: every scene starts on a hit and has a groove of its own, a short fill runs into the cut, and
the beat holds its breath where a finger is about to press something: the click, the tap, the rocket.
Over the four empty chairs it follows the chairs.

Nobody else has a right in it. The beat is our own, the drums are single hits from Sonic Pi (CC0, free
for commercial work), and the bass, the clap and the risers are made here. No loops out of a library:
the platforms know those by heart, and could take the film for somebody else's song.
"""
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from sound import FPS, N, SR, T, band, db, loudness, room
from voice import OUT, fetch

DRUMS = OUT / "sound/drums"

STEP = 0.125  # a sixteenth, in seconds
SWING = 0.012  # every second one comes a little late
rng = np.random.default_rng(7)

# The beat, two seconds a line. A step is a sixteenth, 9 is full, 1 is hardly there, and a letter is
# the same twice as fast (a is 1, i is 9). `low` is the bass, `pop` an octave over it, `dip` a step
# under it, `sub` one long note, `chop` a chord that is over before it can be a tune, `crash` the air on
# top of a hit.
SCORE = {
    # The applicants count up, in a hurry. The headline has three hits of its own, so the beat steps aside.
    3: dict(kick="....9...9...9...", clap="........8.......", hat="....747474747443", open="......5...5.....", low="....9678.678.7..", chop="....8......6....", crash="....6..........."),
    # Up to the logo, and a quarter of a second of nothing before it.
    5: dict(kick="....8...8...8.8.", clap="........3.4.56..", hat="3434535464758g..", low=".....567.678.8..", shake="........3435465."),
    # The logo stands on one long note. The groove starts when the picture turns.
    7: dict(kick="9.......9...9...", clap="....7.......9...", hat="......5474737473", open="..........5...6.", sub="9...............", low=".......79..7.7..", dip="...............7", chop="8.........6..7..", crash="8..............."),
    # The team. Only the hats go on under the click.
    9: dict(kick="9...9...9...9...", clap="....8.......8...", hat="7484737473745343", open="..6...5...5.....", low="8.9..7.7.9..8...", pop=".....6....6.....", tom="67..............", tick="...5..4..5......", chop="..8..6...7......", crash="..5............."),
    # Discover.
    11: dict(kick="8...9...9...9...", clap="....9.......9...", hat="5454737473747374", open="....6.5...5...5.", low="7.8.9..7.78..7..", dip="...............7", pop="..........6...6.", tom="..57............", shake="....435243524352", tick=".......5..4..5..", chop="....8..6..7..5..", crash="....6..........."),
    # Define comes in on the last beat, with three ticks.
    13: dict(kick="9...9...9...9...", clap="....9.......9...", hat="737473747374g.43", open="..5...5...5.....", low="8..7.77.8..79.78", pop="......6......6..", tom="..........57....", shake="435243524352....", tick="..5..4..5.......", chop="...7..6..7..8...", crash="............6..."),
    # The tap on the plan. From here on the bass runs, and a roll goes into Create.
    15: dict(kick="9...9...9...8...", clap="....9.......4567", hat="7374.3.373747g8h", open="..5.......5.....", low=".678.6...678.788", pop="....6.....6.....", shake="4352....43524567", tick="..5......5..4...", chop="...6......7..6.."),
    # Create. Again only the hats under the tap on the post.
    17: dict(kick="9...9...9...9...", clap="....9.......9...", hat="7374737473745343", open="..6...6...6.....", low="9678.678.6789...", pop=".....6...6......", shake="435243524352....", tick="..5..5..4..5....", chop="8..7..6...7.....", crash="6..............."),
    # Into the phone. Lighter on its feet: the kick jumps.
    19: dict(kick="7...9.....8.9...", clap="..45....9.......", hat="5454737473747374", open="....6.5...5...5.", low="7.789..78..79...", dip="...............7", pop=".......6.....6..", tom="..57............", shake="....435243524352", tick=".........5..4..5", chop="....7.....6..7..", crash="....6..........."),
    # Up to the launch, closer and closer, and nothing before it.
    21: dict(kick="....9...8.8.8...", clap="9.......6.6.7h..", hat="7374737475768h..", open="..5...5.........", low=".67.8.78.678.8..", shake="435243524657687.", chop="...6..6.7.7.78.."),
    # The site is live: all of it.
    23: dict(kick="9...9...9...9...", clap="....9.......9..5", hat="747374737473747g", open="..7...7...7...7.", low="9678.678.678.6..", dip="..............78", pop=".....7...7....7.", shake="4352435243524352", tick="..5..5..4..5..5.", chop="9..7..8...8..7..", crash="8..............."),
    # The rocket has the stage. Then through the clouds, running, with no ground under the feet.
    25: dict(kick="9...............", hat="75......53645364", low="9.......65646564", shake="........34364637", crash="........5......."),
    # Space opens on a hit. One for "hire less"...
    27: dict(kick="............9...", clap="....3.4.56......", hat="636473747g......", low="6565757677......", shake="4647465766......", sub="............9...", chop="............8...", crash="............8..."),
    # ...one for "grow more", and nothing before the button.
    29: dict(kick="....9...7.7...9.", clap="........6.....7.", hat="64656465756575..", low=".....678.6.7..9.", snap="9.......8.......", chop="....8.........8.", crash="..............6."),
    31: dict(kick="8...8...9.......", clap="....7...........", hat="6374637463......", open="..5...5.........", low=".678.6789.......", chop="........8......."),
}

# The chairs land seven tenths of a second apart, so their beat has a step of its own: chair, snap,
# chair, snap. Its last step is the cut.
CHAIR = 0.175
HOOK = dict(kick="...8...8...9...9....", clap=".....4...5...6...7.7", hat="65767576767776777878", low="...8..68..68..79..78", shake=".......5445354546566", chop=".......5.......6....")

# How the hits sound: the file, dB, left to right, nothing below and above, how fast it dies away (in
# seconds, if it should be shorter than it is), and how much of the room (dB).
KIT = {
    "kick": ("bd_fat", -5, 0, 38, 9000, None, None),
    "clap": (None, -5.5, 0, 350, 9000, None, -9),
    "snap": ("perc_snap", -2, 0, 500, 5000, None, -5),
    "hat": ("hat_bdu", -8, 0.15, 3000, 15000, None, -20),
    "sizzle": ("hat_star", -13, 0.2, 4000, 16000, None, None),
    "open": ("hat_cats", -7, -0.15, 3000, 14000, 0.12, -16),
    "shake": ("hat_gump", -9, -0.35, 2500, 13000, 0.045, -14),
    "tom": ("drum_tom_mid_soft", -9, 0.2, 90, 5000, 0.1, -12),
    "tick": ("elec_tick", -6, 0.4, 300, 8000, None, -8),
    "crash": ("drum_cymbal_soft", -9, -0.1, 1500, 13000, None, -8),
}
LOW = 36  # the one note of the bass, a C like the notes of the effects


def hits(row, start, step=STEP, swing=SWING):
    """A line of the score as (second, dB)."""
    out = []
    for i, c in enumerate(row):
        at = start + i * step + swing * (i % 2)
        if c.isdigit():
            out.append((at, (int(c) - 9) * 2.4))
        elif c != ".":
            loud = (ord(c) - 96 - 9) * 2.4
            out += [(at, loud), (at + step / 2, loud - 3)]
    return out


def score():
    """Everything that is played, by instrument."""
    plan = {name: [] for name in (*KIT, "low", "dip", "pop", "sub", "chop")}
    for name, row in HOOK.items():
        assert len(row) == 20, (name, row)
        plan[name] += hits(row, 32 / FPS - 3 * CHAIR, CHAIR, 0)
    for start, rows in SCORE.items():
        for name, row in rows.items():
            assert len(row) == 16, (start, name, row)
            plan[name] += hits(row, start)
    # Two that always go together: a second, thinner hat, and fingers between the hands.
    plan["sizzle"] = plan["hat"]
    plan["snap"] += [(at, loud - 4) for at, loud in plan["clap"]]
    return plan


def clap():
    """Five hands that are not quite together, and the wall behind them."""
    gen, t = np.random.default_rng(2), np.arange(int(0.4 * SR)) / SR
    hands = sum(np.where(t >= at, np.exp(-np.maximum(t - at, 0) / fall), 0) * loud for at, fall, loud in ((0, 0.003, 0.7), (0.008, 0.004, 0.9), (0.017, 0.003, 0.8), (0.027, 0.005, 0.9), (0.038, 0.07, 1)))
    noise = gen.standard_normal((len(t), 1)) * 0.8 + gen.standard_normal((len(t), 2)) * 0.5
    return (band(noise, 850, 2300) + 0.45 * band(noise, 2300, 8000)) * hands[:, None]


def drum(name):
    """One hit, from its first sound on, no louder than 1."""
    file, _, _, below, above, fall, _ = KIT[name]
    if file:
        x, sr = sf.read(DRUMS / f"{file}.flac", always_2d=True)
        x = resample_poly(x[:, [0, -1]], SR // 300, sr // 300)
    else:
        x = clap()
    x = x[max(0, np.argmax(np.abs(x).max(1) > 0.1 * np.abs(x).max()) - 48) :]
    x[:48] *= np.linspace(0, 1, 48)[:, None]
    if fall:
        x = x * np.exp(-np.arange(len(x)) / SR / fall)[:, None]
    if name == "kick":
        # The felt of the beater: without it a phone would not know that there is a drum.
        t = np.arange(int(0.02 * SR)) / SR
        x[: len(t)] += (band(np.random.default_rng(6).standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.0025) * 0.5 * np.abs(x).max())[:, None]
    x = band(x, below, above)
    return x / np.abs(x).max()


def track(name, notes):
    """A drum over the whole film. A soft hit is a darker one too, and no two are the same."""
    _, gain, pan, _, above, _, wet = KIT[name]
    x, out = drum(name), np.zeros((N, 2))
    dark = band(x, None, above * 0.45)
    for at, loud in notes:
        soft = np.clip(-loud / 14, 0, 1)
        y = (x * (1 - soft) + dark * soft) * db(loud + rng.uniform(-0.8, 0.8) * (name != "kick"))
        i = max(0, round((at + rng.normal(0, 0.0012) * (name not in ("kick", "clap"))) * SR) - 48)
        out[i : i + len(y)] += y[: N - i]
    sides = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * np.sqrt(2)
    out *= sides * db(gain)
    return out if wet is None else room(out, 0.5, wet, 7000)


def rubber(notes, note, long, bright):
    """The bass: a sine that bends itself, hard at first and soft right after, so that a phone hears it too."""
    out, f = np.zeros((N, 2)), 440 * 2 ** ((note - 69) / 12)
    s = np.arange(int(long * SR)) / SR
    turn = 2 * np.pi * f * s
    x = np.sin(turn + (bright * np.exp(-s / (0.3 * long)) + 0.35) * np.sin(turn))
    x *= np.clip(s / 0.003, 0, 1) * np.exp(-s / (1.6 * long)) * np.clip((long - s) / (0.25 * long), 0, 1)
    for at, loud in notes:
        i = round(at * SR)
        out[i : i + len(x)] += (x * db(loud))[: N - i, None]
    return out


def chop(notes):
    """A chord without a third, over before it can be a tune. It gives the drums their colour."""
    s, gen, out = np.arange(int(0.25 * SR)) / SR, np.random.default_rng(4), np.zeros((N, 2))
    x = np.zeros((len(s), 2))
    for note, loud in ((48, 1), (55, 0.8), (60, 0.7), (62, 0.4)):
        for side, off in ((0, -5), (1, 5)):
            f = 440 * 2 ** ((note - 69 + off / 100) / 12)
            for h in range(1, int(6000 / f)):
                x[:, side] += loud / h * np.exp(-s * (12 + f * h / 80)) * np.sin(2 * np.pi * f * h * s + 0.4 * gen.uniform(-1, 1))
    x *= (np.clip(s / 0.002, 0, 1) * np.clip((0.25 - s) / 0.05, 0, 1))[:, None] / np.abs(x).max()
    for at, loud in notes:
        for k, sides in ((0, (1, 1)), (3, (0.12, 0.3)), (6, (0.09, 0.04))):
            i = round((at + k * STEP) * SR)
            if i < N:
                out[i : i + len(x)] += (x * sides * db(loud))[: N - i]
    return out


def sweep(start, end, low, high, up=True):
    """Noise that opens on the way up to a hit, or closes behind one."""
    n, gen = round((end - start) * SR), np.random.default_rng(int(start * 100))
    noise, k = gen.standard_normal((n, 2)), np.linspace(0, 1, n)[:, None]
    centre, out = np.log2(low) + k * np.log2(high / low), 0
    for f in np.geomspace(low, high, 9):
        out = out + band(noise, f / 1.2, f * 1.2) * np.exp(-(((np.log2(f) - centre) / 0.6) ** 2))
    shape = k**2.2 if up else (1 - k) ** 3
    out *= shape * np.clip((1 - k) * n / 400, 0, 1) * np.clip(k * n / 400, 0, 1)
    track, i = np.zeros((N, 2)), round(start * SR)
    track[i : i + n] = out / np.abs(out).max()
    return track


def duck(kicks, deep, fall=0.11):
    """What steps back for every kick."""
    out, t = np.zeros(N), np.arange(N) / SR
    for at, loud in kicks:
        i, j = round(at * SR), min(N, round((at + 1) * SR))
        s = t[i:j] - t[i]
        out[i:j] = np.maximum(out[i:j], np.clip(s / 0.004, 0, 1) * np.exp(-np.maximum(s - 0.03, 0) / fall) * db(loud / 2))
    return db(-deep * out)[:, None]


# Air on the way up to the logo, Create, the launch and space, and behind the three big hits.
RISES = [(5.5, 6.75), (16.0, 17.0), (21.25, 22.75), (26.75, 28.25)]
FALLS = [(7.0, 8.5), (23.0, 24.25), (28.5, 30.25)]


def music():
    """Every instrument at its level. The kick stands alone: the rest makes room for it."""
    plan = score()
    out = {name: track(name, plan[name]) for name in KIT}
    out["low"] = rubber(plan["low"], LOW, 0.135, 4.5) * db(-7)
    out["dip"] = rubber(plan["dip"], LOW - 2, 0.135, 4.5) * db(-7)
    out["pop"] = rubber(plan["pop"], LOW + 12, 0.09, 2.6) * db(-8)
    out["sub"] = rubber(plan["sub"], LOW, 1.0, 1.6) * db(-14)
    out["chop"] = band(chop(plan["chop"]), 180) * db(1)
    out["rise"] = sum(sweep(*s, 500, 7000) for s in RISES) * db(-13)
    out["fall"] = sum(sweep(*s, 6000, 500, False) for s in FALLS) * db(-17)
    for name, deep in dict(low=9, dip=9, pop=6, sub=9, chop=5, hat=2, sizzle=2, open=3, shake=3, rise=4, fall=4).items():
        out[name] *= duck(plan["kick"], deep)
    return out


def prepare():
    """The drums, once."""
    files = [f"{file}.flac" for file, *_ in KIT.values() if file]
    if all((DRUMS / file).exists() for file in files):
        return
    print("fetching the drums")
    DRUMS.mkdir(parents=True, exist_ok=True)
    for name, data in fetch("supersonic-scsynth-samples", "0.107.1", (*(f"/{file}" for file in files), "/LICENSE")).items():
        (DRUMS / name.rsplit("/", 1)[1]).write_bytes(data)


def main():
    prepare()
    parts = music()
    for name, x in parts.items():
        print(f"{name:6s} {loudness(x):6.1f} LUFS, peak {20 * np.log10(np.abs(x).max()):.1f} dB")
    mix = sum(parts.values())
    # All of it a little into the red, like tape: the hits are rounder and hold together.
    mix = np.tanh(mix * 1.2) / 1.2
    mix[-SR // 3 :] *= np.cos(np.linspace(0, np.pi / 2, SR // 3))[:, None]
    mix *= db(-20 - loudness(mix))
    wav = OUT / "sound/music.wav"
    sf.write(wav, mix, SR, "PCM_24")
    print(wav)


if __name__ == "__main__":
    main()
