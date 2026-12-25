"""
The sound of the promo film: an effect on every move that matters, mixed with the voice and the music.

    pip install numpy scipy soundfile
    python3 -B scripts/sound.py              out/sound/effects.wav, then a film for every voice in out/voice:
                                             out/mtc-promo-<format>-<voice>.mp4
    python3 -B scripts/sound.py heart        one voice
    python3 -B scripts/sound.py --sound      only the sound, no films

The effects are from SFX Kit by Wyzowl (CC0, free for commercial work). They come from npm on the
first run and stay in out/sound/kit. Every one has a sync point, the moment in it that has to meet
the picture, and a level that sits right next to the others. Only the rocket's engine and the wind
above the clouds are made here.

Few and quiet: a sound for what the eye follows, none for the rest. The voice comes first, and it
hardly ever stops, so the effects step back a little while it speaks. The notes are all in C, from
the four roles to the logo.

The music is out/sound/music.wav, from music.py, far behind: she stands about 14 dB over it. It comes
up a little where she takes a breath, and that is where the logo is and where the film ends.
"""
import json, re, sys
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, resample, sosfilt

from voice import OUT, SECONDS, fetch, ffmpeg

SR, FPS = 48000, 60
N = int(SECONDS * SR)
KIT = OUT / "sound/kit"
MUSIC = -6.5, -3  # dB: how loud the music is, and how much further down while she speaks

# The film's own clock.
T = SimpleNamespace(**{k: int(v) for k, v in re.findall(r"^  (\w+): (\d+),", (OUT.parent / "src/film/time.ts").read_text(), re.M)})


def chair(land, pan, tune):
    """It comes down on a wooden floor, and makes two small bounces."""
    return [
        (land - 7, "swish-soft", -9, pan, -3),
        (land, "impact-heavy-firm", 0, pan, tune),
        (land, "impact-medium-hard", -7, pan, tune + 1),
        (land + 14, "impact-medium-firm", -11, pan, tune + 2),
        (land + 24, "foley-wood-touch", -16, pan, tune + 2),
    ]


def swipe(at):
    """The finger takes the page, pulls, and the page flies."""
    return [(at - 14, "click-tap-soft", 0, 0.1), (at - 4, "swipe-medium-firm", 1, 0.1), (at, "whoosh-fast-medium", -5, -0.1, -2)]


PICKS = (9, 23, 37, 52)  # the four roles in the list, as the hand passes over them

# Frame, sound, and if it needs them: dB up or down, left to right (-1 to 1), semitones. What pops up
# is heard when it can be seen, three or four frames after the frame it starts on in the scene.
FLOOR = [*chair(32, -0.5, 0), *chair(74, -0.18, -1), *chair(116, 0.18, 1), *chair(158, 0.5, 0)]
CUES = [
    (2, "pop-medium-in", -7),
    (172, "pop-small-bubble", -3, 0.4),
    # The chairs were the picture on a job post. The applicants count up, and the badge lands.
    (T.pain, "whoosh-slow-medium", -3, 0, -2),
    (T.pain + 3, "data-countup-short", 2),
    (T.pain + 57, "data-number-land", 0, 0.3),
    # Further back: the rest of the pile, and the headline, one hit for each of its lines.
    (T.pain + 75, "foley-paper-slide", -3, -0.5),
    (T.pain + 82, "foley-paper-slide", -3, 0.5, 2),
    (T.pain + 80, "whoosh-slow-soft", -2, 0, -2),
    (T.pain + 85, "impact-deep-hard", -7),
    (T.pain + 100, "impact-deep-hard", -8, 0, 1),
    (T.pain + 108, "impact-deep-hard", -6, 0, -2),
    # All of it is drawn into the cut, and there is the logo, with its bell.
    (T.logo, "reverse-whoosh-medium-soft", 0),
    (T.logo, "sting-minimal-long", 2),
    (T.logo, "boom-hit-medium", -1),
    (T.turn, "whoosh-medium-soft", -4),
    # Close to the team: a note for every role, going up, and the last one is the button.
    (T.team, "swish-medium", -5, 0.4),
    *[(T.team + at, f"tone-step-{i + 1}", 2, -0.1) for i, at in enumerate(PICKS)],
    *[(T.team + at, "click-toggle-on-soft", -3, 0.2) for at in PICKS],
    (T.team + 94, "click-mouse-firm", 4),
    (T.team + 97, "tone-step-5", 4),
    (T.discover, "whoosh-slow-medium", -1, 0, -1),
    # Discover: the call opens.
    (T.discover + 14, "notification-success-pluck", -3, 0.1),
    (T.discover + 60, "whoosh-slow-soft", -5, 0, -2),
    # Define: three ticks by themselves, the last one by hand.
    *swipe(T.define),
    *[(T.define + at, "click-toggle-on-soft", 2, 0.1, 2 * i) for i, at in enumerate((17, 24, 31))],
    (T.define + 74, "click-tap-medium", 5),
    (T.define + 78, "notification-success-soft", 0),
    # Create: four pieces of work are ready. The hand taps the post and the camera dives into it.
    *swipe(T.create),
    *[(T.create + 30 + 7 * i, "pop-medium-in", -5, (-0.3, 0.3)[i % 2], (0, 4, 7, 9)[i]) for i in range(4)],
    (T.phone - 44, "click-tap-medium", 5, -0.1),
    (T.phone - 18, "whoosh-slow-medium", 0),
    # The phone: a like, and the message.
    (T.phone + 54, "pop-medium-in", -8, -0.4),
    (T.phone + 78, "pop-medium-bubble", -4, -0.1),
    (T.phone + 110, "notification-message-in-clear", 5, 0.2),
    # The site is live.
    (T.launch, "whoosh-medium-medium", 0, 0, -1),
    (T.launch + 62, "notification-success-chime", 3, -0.2),
    # The rocket comes in, ducks and fires; then through the clouds, and up.
    (T.launch + 101, "whoosh-fast-soft", 0, -0.5, -2),
    (T.launch + 144, "reverse-whoosh-short-soft", 0, -0.2),
    (T.launch + 144, "boom-hit-medium", 5),
    (T.launch + 158, "whoosh-slow-hard", -1, 0, -3),
    (T.clouds, "whoosh-slow-medium", -3, 0, -3),
    (T.end - 12, "whoosh-medium-hard", -5, 0, -2),
    # Space: one deep breath, then hardly anything.
    (T.end + 2, "boom-drop-medium", 3),
    (T.end + 48, "shimmer-medium-soft", -2),
    (T.end + 134, "click-mouse-firm", 5),
    (T.end + 135, "sting-minimal-long", 3),
    (T.end + 135, "boom-hit-medium", -1),
]


def prepare():
    """The sounds, once."""
    if (KIT / "sounds.json").exists():
        return
    print("fetching the sound effects")
    for name, data in fetch("@fastmotion/sfx", "0.7.0", (".flac", "sounds.json", "LICENSE-SOUNDS")).items():
        file = KIT / name.removeprefix("package/")
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)


@lru_cache(None)
def sounds():
    return {s["id"]: s for s in json.loads((KIT / "sounds.json").read_text())["sounds"]}


def db(x):
    return 10 ** (x / 20)


def band(x, low=None, high=None):
    """Only what lies between two frequencies."""
    kind, at = ("band", [low, high]) if low and high else ("high", low) if low else ("low", high)
    return sosfilt(butter(2, at, kind, fs=SR, output="sos"), x, axis=0)


def place(track, frame, name, gain=0, pan=0, tune=0):
    """Puts a sound on the track with its sync point on that frame."""
    s = sounds()[name]
    x, sr = sf.read(KIT / s["file"], always_2d=True)
    assert sr == SR
    speed = 2 ** (tune / 12)
    if tune:
        x = resample(x, round(len(x) / speed))
    left, right = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    x = x[:, [0, -1]] * [left, right] * np.sqrt(2) * db(gain)
    at = round((frame / FPS - s["sync"]["at"] / speed) * SR)
    x = x[max(0, -at) :]
    at = max(0, at)
    x = x[: N - at]
    track[at : at + len(x)] += x


def room(x, long, wet, high):
    """The same sound in a room: `long` until it is gone, `wet` dB of it, nothing above `high`."""
    rng = np.random.default_rng(5)
    t = np.arange(int(long * 1.3 * SR)) / SR
    out = []
    for c in range(2):
        tail = band(rng.standard_normal(len(t)) * 10 ** (-3 * t / long) * np.clip((t - 0.006) / 0.01, 0, 1), 180, high)
        out.append(fftconvolve(x[:, c], tail * db(wet) / np.sqrt((tail**2).sum()))[: len(x)])
    return x + np.stack(out, 1)


def curve(points):
    """A line through (frame, value), one value for every sample of the film."""
    f, v = zip(*points)
    return np.interp(np.arange(N) / SR * FPS, f, v)


def engine():
    """The rocket: a low roar, brighter when it fires, under the voice in the clouds, gone in space. And the wind up there."""
    rng = np.random.default_rng(3)
    fire, turn, end = T.launch + 142, T.end - 70, T.end
    noise = lambda n=2: rng.standard_normal((N, n))
    loud = curve([(T.launch + 92, 0), (T.launch + 106, 0.1), (fire - 22, 0.12), (fire - 3, 0.3), (fire + 3, 1), (fire + 12, 0.9), (fire + 34, 0.5), (T.clouds + 6, 0.32), (turn, 0.24), (end - 30, 0.4), (end - 16, 0.75), (end - 4, 0.4), (end + 14, 0), (T.total, 0)])
    bright = curve([(0, 0.1), (fire - 4, 0.15), (fire + 4, 1), (fire + 30, 0.7), (T.clouds + 10, 0.25), (turn, 0.2), (end - 18, 0.8), (end + 10, 0.1), (T.total, 0.1)])
    # The flame never burns evenly.
    flicker = 1 + 0.9 * band(noise(1), 3, 14) * np.sqrt(SR / 22)
    low = band(noise(1), 38, 170) * 3.4 + band(noise(), 90, 520) * 1.5
    roar = low * [1, 1] + band(noise(), 500, 3200) * 0.95 * bright[:, None]
    pan = curve([(T.launch + 92, -0.6), (fire, -0.35), (T.clouds, 0), (T.total, 0)])
    side = np.stack([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)], 1) * np.sqrt(2)
    roar *= side * np.clip(flicker, 0.4, 1.7) * loud[:, None] ** 1.3
    gust = 1 + 0.5 * np.sin(np.arange(N) / SR * 2.1)[:, None] * [1, -1]
    wind = band(noise(), 350, 1500) * gust * curve([(T.clouds - 26, 0), (T.clouds + 14, 1), (end - 34, 0.8), (end + 6, 0), (T.total, 0)])[:, None]
    return roar * 0.21 + wind * 0.045


def effects():
    floor, track = np.zeros((N, 2)), np.zeros((N, 2))
    for cue in FLOOR:
        place(floor, *cue)
    for cue in CUES:
        place(track, *cue)
    # The chairs stand in an empty room; the rest gets only a little air around it.
    out = room(floor, 0.7, -9, 5000) + room(track, 0.45, -21, 7000) + engine()
    # Never a dead silence: what is left between two sounds is the air of a quiet room.
    out += band(np.random.default_rng(9).standard_normal((N, 2)), 80, 900) * db(-52)
    out = band(out, 32)
    out[-SR // 3 :] *= np.linspace(1, 0, SR // 3)[:, None]
    return out


def speaking(voice):
    """0 to 1: whether somebody is speaking. It opens quickly and closes slowly."""
    step = SR // 200
    level = np.sqrt((voice[: len(voice) // step * step].mean(1).reshape(-1, step) ** 2).mean(1))
    on, out = 0.0, []
    for want in np.clip((20 * np.log10(level + 1e-9) + 42) / 14, 0, 1):
        on += (want - on) * (0.35 if want > on else 0.022)
        out.append(on)
    return np.interp(np.arange(N), np.arange(len(out)) * step + step / 2, out)


def loudness(x):
    log = ffmpeg("-v", "info", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-", data=x.astype(np.float32).tobytes()).stderr.decode()
    return float(re.findall(r"I:\s+(-[\d.]+) LUFS", log)[-1])


def main():
    prepare()
    names = [a for a in sys.argv[1:] if not a.startswith("-")] or [p.stem for p in sorted((OUT / "voice").glob("*.wav"))]
    fx = effects()
    sf.write(OUT / "sound/effects.wav", fx, SR, "PCM_24")
    print(f"effects  {len(FLOOR) + len(CUES)} sounds, {loudness(fx):.1f} LUFS")
    tune = OUT / "sound/music.wav"
    music = sf.read(tune, always_2d=True)[0] if tune.exists() else np.zeros((N, 2))
    for name in names:
        voice, _ = sf.read(OUT / f"voice/{name}.wav", always_2d=True)
        voice = np.pad(voice, ((0, max(0, N - len(voice))), (0, 0)))[:N]
        speaks = speaking(voice)[:, None]
        mix = voice + fx * db(-4 * speaks) + music * db(MUSIC[0] + MUSIC[1] * speaks)
        wav = OUT / f"sound/{name}.wav"
        # Loud enough for a phone, and never over the edge.
        raw = ("-f", "f32le", "-ar", str(SR), "-ac", "2")
        ffmpeg(*raw, "-i", "-", "-af", f"volume={-14.5 - loudness(mix):.2f}dB,alimiter=limit=0.8:level=false:latency=true", "-c:a", "pcm_s24le", str(wav), data=mix.astype(np.float32).tobytes())
        print(wav)
        if "--sound" in sys.argv:
            continue
        for film in sorted(OUT.glob("mtc-promo-*x*.mp4")):
            if film.stem.count("-") == 2:
                to = film.with_stem(f"{film.stem}-{name}")
                ffmpeg("-i", str(film), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(to))
                print(to)


if __name__ == "__main__":
    main()
