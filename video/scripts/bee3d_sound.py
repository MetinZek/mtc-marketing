"""
The sound of the 3D BalkanBee film: a fast beat without a melody, written onto what moves.

    pip install numpy scipy soundfile
    python3 -B scripts/bee3d_sound.py     out/sound/bee3d.wav and out/bee3d-9x16-sound.mp4, from
                                          out/bee3d-9x16.mp4

The film and the beat share one clock, src/bee3d/clock.ts: 120 beats a minute, so a beat is 30 frames
and a sixteenth is seven and a half. The client asked for music that fits the movement, so everything
that arrives in the picture is something that is played. The carton stands on the first drum, its tape
closes on a clap, the cells of the honeycomb are toms and the names of the bee's parts are the hats.
Yellow, white and dark are three hits, the parts of a screen come in as a run of sixteenths, and every
parcel lands on a drum of its own. Before each of the big moves the beat holds its breath.

And the movement itself is measured in the finished picture, frame by frame: the air around it gets
louder and brighter the quicker it goes, and so do the short strokes under the beat.

His other words still count: nothing that sings, no bells, no clicks, no notes, and not many effects.
So there are only two that are not part of the beat, one soft hit under each of the two logos.

The drums are those of the promo film, from music.py and sound.py.
"""
import re
import sys
from types import SimpleNamespace

import numpy as np
import soundfile as sf

import music
import sound
from sound import FPS, SR, band, db, loudness, place, room
from voice import OUT, ffmpeg


def clock():
    """T and HITS, as they stand in the film's own file."""
    code = re.sub(r"/\*.*?\*/|//[^\n]*", "", (OUT.parent / "src/bee3d/clock.ts").read_text(), flags=re.S)
    out = []
    for name in ("T", "HITS"):
        body = re.search(rf"const {name} = \{{(.*?)\n\}};", code, re.S).group(1)
        out.append(SimpleNamespace(**{k: [int(n) for n in re.findall(r"\d+", v)] if "[" in v else int(v) for k, v in re.findall(r"(\w+): (\[[^\]]*\]|\d+)", body)}))
    return out


T, HITS = clock()
N = round(T.total / FPS * SR)
music.N = sound.N = N  # both were written for a film of another length

# The beat, two seconds a line, written as in music.py: a step is a sixteenth, 9 is full, 1 is hardly
# there, and a letter is the same twice as fast (a is 1, i is 9).
SCORE = {
    # The carton falls, and stands on the first hit. From there a pulse, a little more with every beat, and its tape closes on the clap.
    0: dict(kick="....9...7...8...", hat="....5.4.5.4.5.44", shake="......2323243456", low="....9.....6.7..5", clap="............8...", open="............4...", sub="....8...........", pulse="....5.3.4.3.4354"),
    # It turns its corner to us and is a drawing. Nothing before the honeycomb, and its cells come in twos: three toms.
    2: dict(kick="9...8...9...7...", clap="7...5...9.......", hat="6.5.6...6.5.4.54", open="..5.........5...", shake="432434..43243243", low="8..6....9..5.6.7", tom="........799...45", chop="7.......6.......", crash="5...............", pulse="5354....64535454"),
    # The cell comes apart, and its three names are a run on the hats. The dark one opens on the clap, and there are three dots.
    4: dict(kick="9...7...9.....6.", clap="7.......9.....45", hat="ii5.5.4.6.4.5.44", open="......5.......5.", shake="4324324343243456", low="8..5..6.9..6.7..", tom="..........678...", chop="6.......7.......", pulse="5354535464535454"),
    # Four ideas are dealt like cards, and stand there. Closer and closer, and one logo.
    6: dict(kick="9.......9..7..6.", clap="7.....4.9...6...", hat="ii..4.4.6.5.def.", open="..........5.....", shake="..222234.43243..", low="8.......9..7....", tom="ii..............", chop="6.......8.......", crash="........7.......", sub="........9.......", pulse="5...4.4.65455..."),
    # Yellow, white, dark: three, two and three eighths.
    8: dict(kick="9...6.9...9...6.", clap="8.....8...8...5.", hat="7464746474647464", open="..5.....5...5...", shake="4353435343534354", low="9..67.9.679.6.78", chop="7.....7...7.....", crash="6...............", pulse="7455457457547546"),
    # The phone, and its screen comes in part by part. A breath before the finger is there.
    10: dict(kick="9...8...9.7.6...", clap="....7.......7...", hat="7464646464......", open="..5...5.........", shake="43534353435.....", low="9..6.78.9.6.6...", tom="..5566778.......", crash="5...............", chop="5...............", pulse="6455545564......"),
    # It turns round once: all of it, and the home screen comes in the same way.
    12: dict(kick="9...9...9...9.8.", clap="....8.......8.7.", hat="7474747474747474", open="..6...6...6...6.", shake="4353435343534354", low="9678.678.6789.78", tom="..5566778.......", chop="8..6..7...6...7.", crash="7...............", pulse="7565656565656565"),
    # Four parcels, four drums. Then the camera tears itself away.
    14: dict(kick="7.9.9.9.9..8..7.", clap="........9...7...", hat="6464747474747...", open="....6...6.6.....", shake="435343534353....", low="6.8.8.8.9..67...", tom="..7.8.8.9.......", chop="........7..6....", crash="........5.......", pulse="6465656575657..."),
    # The watch.
    16: dict(kick="9...9...9.......", clap="....8...8.......", hat="74747474643.3...", open="..6...6.........", shake="4353435343222...", low="9678.678.7......", chop="8..6..7.........", crash="7...............", pulse="756565656443...."),
    # The logo stands. Only the pulse of the beginning is left, for the names. Ours has the last word.
    18: dict(kick="9.......7.......", hat="..4...4.........", shake="..2222223.......", low="9...............", sub="9.......7.......", crash="6...............", chop="6...............", pulse="5.3.4.3.3......."),
}

# A long breath into each hit that the beat has made room for: first frame, last frame, from where to where
# in Hz, and dB. It is over a moment before the hit, so that the hit is alone.
RISES = [
    (0, HITS.stand, 5200, 420, -15),
    (T.package - 20, T.package, 500, 5500, -18),
    (T.honeycomb - 22, T.honeycomb, 500, 6500, -17),
    (T.logo - 34, T.logo, 450, 6500, -15),
    (T.yellow - 26, T.yellow, 380, 7500, -13),
    (T.home - 22, T.home, 450, 7000, -15),
    (HITS.whip - 12, T.watch, 400, 7500, -14),
    (HITS.open - 8, HITS.mark, 350, 6500, -15),
]

# Frame, sound, dB up or down.
CUES = [
    (T.logo, "impact-deep-soft", -1),
    (HITS.mark, "impact-deep-soft", 0),
    (HITS.ours, "impact-deep-soft", -1),
]
BEAT = -20  # LUFS
FILM = -17.5


def movement(film):
    """How much the picture changes from frame to frame, 0 to 1, for every sample of the sound."""
    small = 54, 96
    raw = ffmpeg("-i", str(film), "-vf", f"scale={small[0]}:{small[1]}:flags=area,format=gray", "-f", "rawvideo", "-").stdout
    x = np.frombuffer(raw, np.uint8).reshape(-1, small[1], small[0]).astype(np.float32)
    d = np.abs(np.diff(x, axis=0)).mean((1, 2))
    d = np.convolve(np.pad(d, 2, "edge"), (0.1, 0.25, 0.3, 0.25, 0.1), "valid")
    return np.interp(np.arange(N) / SR * FPS, np.arange(len(d)) + 0.5, np.clip(d / np.percentile(d, 97), 0, 1))


def plan():
    out = {name: [] for name in ("kick", "clap", "hat", "open", "shake", "tom", "crash", "low", "sub", "chop", "pulse")}
    for start, rows in SCORE.items():
        for name, row in rows.items():
            assert len(row) == 16, (start, name, len(row))
            out[name] += music.hits(row, start)
    # Two that always go together: a second, thinner hat, and fingers between the hands.
    return out | {"sizzle": [(at, loud - 3) for at, loud in out["hat"]], "snap": [(at, loud - 4) for at, loud in out["clap"]]}


def pulse(notes, moves):
    """Short strokes of one chord without a third. It never changes, so it is no tune: what changes is how bright it is, with the movement."""
    s, out = np.arange(int(0.16 * SR)) / SR, np.zeros((N, 2))
    shape = np.clip(s / 0.002, 0, 1) * np.exp(-s / 0.05) * np.clip((0.16 - s) / 0.03, 0, 1)
    waves = {}
    for note, loud in ((48, 1), (55, 0.7), (60, 0.6)):
        for side, off in ((0, -6), (1, 6)):
            f = 440 * 2 ** ((note - 69 + off / 100) / 12)
            for h in range(1, int(7000 / f)):
                waves[note, side, h] = f * h, loud / h * np.sin(2 * np.pi * f * h * s + h * 1.7 + note)
    strokes = []
    for top in np.geomspace(500, 4500, 8):
        x = np.zeros((len(s), 2))
        for (_, side, _), (f, wave) in waves.items():
            x[:, side] += wave / (1 + (f / top) ** 4)
        strokes.append(x * shape[:, None])
    most = max(np.abs(x).max() for x in strokes)
    for at, loud in notes:
        i = round(at * SR)
        x = strokes[round(moves[min(N - 1, i)] ** 0.6 * 7)] / most * db(loud)
        out[i : i + len(x)] += x[: N - i]
    return band(out, 150)


def beat(moves):
    todo = plan()
    out = {name: music.track(name, todo[name]) for name in todo if name in music.KIT}
    for name, more in dict(tom=3, hat=3, sizzle=3, open=4, shake=6).items():
        out[name] *= db(more)
    out["low"] = music.rubber(todo["low"], music.LOW, 0.135, 4.5) * db(-7)
    out["sub"] = music.rubber(todo["sub"], music.LOW, 1.0, 1.6) * db(-13)
    out["chop"] = band(music.chop(todo["chop"]), 180) * db(1)
    out["pulse"] = pulse(todo["pulse"], moves) * db(-7)
    for name, deep in dict(low=9, sub=9, chop=5, pulse=8, hat=2, sizzle=2, open=3, shake=3).items():
        out[name] *= music.duck(todo["kick"], deep)
    mix = sum(out.values())
    return mix * db(BEAT - loudness(mix)), out


def air(moves):
    """What a thing makes in the room when it goes by, and the long breaths."""
    noise, out = np.random.default_rng(12).standard_normal((N, 2)), 0
    centre = np.log2(320) + moves**0.7 * np.log2(4200 / 320)
    for f in np.geomspace(220, 9000, 12):
        out = out + band(noise, f / 1.2, f * 1.2) * np.exp(-(((np.log2(f) - centre) / 0.7) ** 2))[:, None]
    out *= moves[:, None] ** 1.4
    out *= db(-17) / np.abs(out).max()
    return out + sum(music.sweep(a / FPS, (b - 3) / FPS, low, high) * db(loud) for a, b, low, high, loud in RISES)


def main():
    music.prepare()
    sound.prepare()
    film = OUT / "bee3d-9x16.mp4"
    moves = movement(film)
    fx = np.zeros((N, 2))
    for cue in CUES:
        place(fx, *cue)
    drums, parts = beat(moves)
    if "--parts" in sys.argv:
        for name, x in parts.items():
            print(f"{name:7s} {loudness(x):6.1f} LUFS")
    # All of it a little into the red, like tape: the hits are rounder and hold together.
    mix = np.tanh((drums + air(moves)) * 1.6) / 1.6 + room(fx, 0.5, -18, 6000)
    # Never a dead silence: what is left is the air of a quiet room.
    mix = band(mix + band(np.random.default_rng(9).standard_normal((N, 2)), 80, 900) * db(-60), 30)
    mix[-SR // 2 :] *= np.cos(np.linspace(0, np.pi / 2, SR // 2))[:, None]
    wav = OUT / "sound/bee3d.wav"
    raw = ("-f", "f32le", "-ar", str(SR), "-ac", "2")
    ffmpeg(*raw, "-i", "-", "-af", f"volume={FILM - loudness(mix):.2f}dB,alimiter=limit=0.75:level=false:latency=true", "-c:a", "pcm_s24le", str(wav), data=mix.astype(np.float32).tobytes())
    done, _ = sf.read(wav, always_2d=True)
    print(f"{wav}: {loudness(done):.1f} LUFS, peak {20 * np.log10(np.abs(done).max()):.1f} dB")
    to = film.with_stem(f"{film.stem}-sound")
    ffmpeg("-i", str(film), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(to))
    print(to)


if __name__ == "__main__":
    main()
