"""
The sound of the BalkanBee film: a quiet beat without a melody, and four soft sounds. Nobody speaks.

    pip install numpy scipy soundfile
    python3 -B scripts/balkanbee_sound.py     out/sound/balkanbee.wav, and out/balkanbee-9x16-sound.mp4 if
                                              out/balkanbee-9x16.mp4 is there

The client's words for it: very simple, soft air on a big move and one soft hit when the logo lands,
no bells, no clicks, no notes. So the beat steps aside for each of the four, and they are never heard
through it: the ideas fall together, the logo is there, its yellow fills the frame, our own logo is last.

The drums and the effects are those of the promo film, from music.py and sound.py.
"""
import re
from types import SimpleNamespace

import numpy as np
import soundfile as sf

import music
import sound
from sound import FPS, SR, band, db, loudness, place, room
from voice import OUT, ffmpeg

T = SimpleNamespace(**{k: int(v) for k, v in re.findall(r"^  (\w+): (\d+),", (OUT.parent / "src/balkanbee/time.ts").read_text(), re.M)})
N = round(T.total / FPS * SR)
music.N = sound.N = N  # both were written for a film of another length

# The beat, two seconds a line, written as in music.py: a step is a sixteenth, 9 is full, 1 is hardly there.
SCORE = {
    # The first line. Only a pulse.
    0: dict(kick="7.......7.......", hat="..4...4...4...4.", shake="........23232434"),
    # Package. Honeycomb and bee each come in on a hit.
    2: dict(kick="8.......8.....7.", clap="....6.......6...", hat="5.4.5.4.6.4.5.4.", shake="3243324332433243", low="7..5....7..5..6."),
    # Chat, and the four of them stand there: the beat goes on without its ground.
    4: dict(kick="7...8...7...6...", clap="....6.......4...", hat="5.4.6.4.5.4.4.3.", shake="3243324332322222", low="..5.7..5..5....."),
    # They fall together. A pencil draws the lines, and then there is only the logo.
    6: dict(kick="7...............", hat="4...........3.3.", shake="..32323343......"),
    # The yellow is on its way. When it is there, so is the beat.
    8: dict(kick="....9...8...8..7", clap="........6...7...", hat="3...5.4.6.4.5.4.", shake="....324332433243", low="....8..5..7.5..7"),
    # The card, the phone.
    10: dict(kick="8...8...9...8...", clap="....6.......6...", hat="5.4.6.4.6.4.5.4.", shake="3243324332433243", low="7..5..6.8..5..6."),
    # The home screen, on the second beat.
    12: dict(kick="8...9...8...8.6.", clap="....7.......6..4", hat="5.4.6.4.6.4.5.44", shake="3243324332433243", low="..5.8..5..6.5.6."),
    # The city: a picture on every other beat.
    14: dict(kick="9...8...9...8...", clap="....6.......6..4", hat="6.4.5.4.6.4.5.44", shake="3243324332433243", low="8..5..6.8..5..6."),
    # The watch opens on the third beat. From there only the pulse of the beginning is left, for the names.
    16: dict(kick="9...8...8.......", clap="....6...........", hat="6.4.5.4...3...3.", shake="3243324.22232223", low="8..5..6.7......."),
    # Our logo has the last word.
    18: dict(shake="22..............", hat="..3............."),
}

# Frame, sound, dB up or down, left to right, semitones.
CUES = [
    (T.logo + 10, "whoosh-slow-soft", 2),
    (T.logo + 72, "impact-deep-soft", 3),
    (T.colours - 12, "whoosh-slow-soft", 2, 0, -2),
    (T.end + 82, "impact-deep-soft", 3),
]
BEAT = -20  # LUFS
FILM = -18.5


def beat():
    plan = {name: [] for name in ("kick", "clap", "snap", "hat", "shake", "low")}
    for start, rows in SCORE.items():
        for name, row in rows.items():
            assert len(row) == 16, (start, name, row)
            plan[name] += music.hits(row, start)
    plan["snap"] = [(at, loud - 4) for at, loud in plan["clap"]]
    out = {name: music.track(name, plan[name]) for name in plan if name != "low"}
    out["low"] = music.rubber(plan["low"], music.LOW, 0.135, 4.5) * db(-7)
    for name, deep in dict(low=9, hat=2, shake=3).items():
        out[name] *= music.duck(plan["kick"], deep)
    mix = np.tanh(sum(out.values()) * 1.2) / 1.2
    return mix * db(BEAT - loudness(mix))


def main():
    music.prepare()
    sound.prepare()
    fx = np.zeros((N, 2))
    for cue in CUES:
        place(fx, *cue)
    mix = beat() + room(fx, 0.5, -18, 6000)
    # Never a dead silence: what is left is the air of a quiet room.
    mix = band(mix + band(np.random.default_rng(9).standard_normal((N, 2)), 80, 900) * db(-60), 30)
    mix[-SR // 2 :] *= np.cos(np.linspace(0, np.pi / 2, SR // 2))[:, None]
    wav = OUT / "sound/balkanbee.wav"
    raw = ("-f", "f32le", "-ar", str(SR), "-ac", "2")
    ffmpeg(*raw, "-i", "-", "-af", f"volume={FILM - loudness(mix):.2f}dB,alimiter=limit=0.7:level=false:latency=true", "-c:a", "pcm_s24le", str(wav), data=mix.astype(np.float32).tobytes())
    print(wav)
    film = OUT / "balkanbee-9x16.mp4"
    if film.exists():
        to = film.with_stem(f"{film.stem}-sound")
        ffmpeg("-i", str(film), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(to))
        print(to)


if __name__ == "__main__":
    main()
