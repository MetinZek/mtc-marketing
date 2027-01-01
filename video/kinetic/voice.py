"""
The voice of a kinetic film, and the moment every single word is said.

    python3 -B voice.py stop                 reads voice/stop.json, writes voice/stop.wav and voice/stop.words.json

voice/<film>.json:

    {"speakers": [{"voice": "heart", "tempo": 1.0, "at": 0.3, "say": ["Scroll.", 0.1, "Stop.", "@2.4", "See?"]}]}

A speaker reads everything in one go, so the melody runs through the whole film. A number is how long the
pause at that place shall be, in seconds; "@2.4" makes the next part begin at that second of the film. Two
speakers are two readings on one track: the pauses of one are where the other one talks.

The reading itself (model, colour of the voice, studio sound) comes from ../scripts/voice.py.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "scripts"))
import voice as studio  # noqa: E402

studio.OUT = HERE / "out"  # so the other film's voice files stay as they are
(studio.OUT / "voice").mkdir(parents=True, exist_ok=True)
SR = studio.SR
LITTLE = {"on", "of", "in", "to", "at", "for", "from", "with", "is", "it", "and", "the", "a", "an", "you", "your", "them", "that"}


def flow(kokoro, name, say, tempo, at0):
    """One reading. Returns the sound and [word, from, to] for every word, in seconds."""
    said, pause = [], {}
    for w in say:
        if isinstance(w, str) and w[0] != "@":
            said.append(w)
        else:
            pause[len(said) - 1] = w
    sounds = [kokoro.tokenizer.phonemize(w).strip() for w in said]
    line = " ".join(sounds)
    audio, start = studio.speak(kokoro, name, line, tempo)
    loud = studio.rms(audio, 120)
    heard = loud > np.percentile(loud, 95) * 0.03

    # Where each part begins and ends, as places in the line of sounds.
    places, at = [], 0
    for s in sounds:
        places.append((at, at + len(s)))
        at += len(s) + 1

    def first(a, b):
        return next(i for i in range(a, b) if line[i].isalpha())

    def last(a, b):
        return next(i for i in range(b - 1, a - 1, -1) if line[i].isalpha())

    cuts, shift = [], at0 * SR - np.where(heard)[0][0] * 120  # from, to, new length
    for i in range(len(sounds) - 1):
        x, y = start[last(*places[i])] // 120, start[first(*places[i + 1])] // 120 + 1
        groups = np.split(np.arange(x, y), np.where(heard[x:y])[0])
        quiet = max(groups, key=len)
        a, b = (quiet[0] + 1) * 120, max(quiet[0] + 1, quiet[-1]) * 120
        want = pause.get(i)
        if want is None:
            want = min((b - a) / SR, 0.3)
        elif isinstance(want, str):
            want = float(want[1:]) - (a + shift) / SR
            if want < 0.04:
                print(f"  {said[i + 1]!r} can't begin at {pause[i][1:]}: the part before it takes until {(a + shift) / SR:.2f}")
                want = 0.04
        cuts.append((a, b, int(want * SR)))
        shift += cuts[-1][2] - (b - a)

    words, ends = [], []
    for (a, b), text in zip(places, said):
        spoken = [m for m in re.finditer(r"\S+", line[a:b]) if any(ch.isalpha() for ch in m.group())]
        # Little words melt together ("on the" is one sound): such a pair shares its time.
        written = [[w] for w in text.split()]
        while len(written) > len(spoken):
            pair = [i for i in range(len(written) - 1) if len(written[i]) == 1 and written[i][0].lower() in LITTLE and written[i + 1][0].lower() in LITTLE]
            if not pair:
                break
            written[pair[0] : pair[0] + 2] = [written[pair[0]] + written[pair[0] + 1]]
        if len(spoken) != len(written):
            print("  the sounds of", repr(text), "are", line[a:b], "- times by part only")
            spoken, written = [re.match(r".*", line[a:b])], [[text]]
        for m, group in zip(spoken, written):
            f, t = first(a + m.start(), a + m.end()), last(a + m.start(), a + m.end())
            x, y = start[f], start[t + 1]
            for i, w in enumerate(group):
                words.append([w, x + (y - x) * i // len(group), x + (y - x) * (i + 1) // len(group)])
        if len(ends) < len(cuts):
            words[-1][2] = max(words[-1][1] + 1200, min(words[-1][2], cuts[len(ends)][0]))
        ends.append(len(words))

    # Cut or stretch the pauses.
    out, at, moves = [], 0, []
    for a, b, n in cuts:
        have = b - a
        mid = (a + b) // 2
        if n < have:
            less = have - n
            out.append(audio[at : mid - less // 2].copy())
            at = mid - less // 2 + less
            moves.append((mid, -less))
        else:
            out += [audio[at:mid].copy(), np.zeros(n - have, np.float32)]
            at = mid
            moves.append((mid, n - have))
    out.append(audio[at:].copy())
    for k, a in enumerate(out):
        if len(a) > 400:
            if k:
                a[:120] *= np.linspace(0, 1, 120)
            if k < len(out) - 1:
                a[-120:] *= np.linspace(1, 0, 120)
    sound = np.concatenate(out)

    def moved(x):
        return x + sum(d for at, d in moves if x >= at)

    words = [[w, moved(a), moved(b)] for w, a, b in words]
    on = words[0][1]
    lead = min(on, 600)
    sound = sound[on - lead :]
    on -= lead
    end = np.where(studio.rms(sound, 120) > np.percentile(loud, 95) * 0.02)[0][-1] * 120 + 2400
    sound = sound[:end]
    sound = sound * 0.1 / np.sqrt((audio[np.abs(audio) > np.percentile(np.abs(audio), 70)] ** 2).mean())
    sound[:360] *= np.linspace(0, 1, 360)
    sound[-1200:] *= np.linspace(1, 0, 1200)
    return sound, lead, [[w, (a - on - lead) / SR, (b - on - lead) / SR] for w, a, b in words]


def main():
    from kokoro_onnx import Kokoro

    studio.prepare()
    kokoro = Kokoro(str(studio.MODEL / "model.onnx"), str(studio.MODEL / "voices.npz"))
    for film in sys.argv[1:]:
        script = json.loads((HERE / f"voice/{film}.json").read_text())
        tracks, words = [], []
        for who in script["speakers"]:
            sound, lead, said = flow(kokoro, who["voice"], who["say"], who.get("tempo", 1), who.get("at", 0.3))
            at = who.get("at", 0.3)
            track = np.zeros(round(at * SR) + len(sound) + SR, np.float32)
            i = round(at * SR) - lead
            track[max(0, i) : i + len(sound)] = sound[max(0, -i) :]
            tracks.append((who["voice"], track))
            words += [[w, round(a + at, 3), round(b + at, 3), who["voice"]] for w, a, b in said]
        words.sort(key=lambda w: w[1])
        n = max(len(t) for _, t in tracks)
        folder = HERE / "voice"
        wavs = []
        for name, t in tracks:
            wav = Path(studio.master(np.pad(t, (0, n - len(t))), name))
            kept = folder / f"{film}.{name}.wav"
            wav.replace(kept)
            wavs.append(kept)
        out = folder / f"{film}.wav"
        if len(wavs) == 1:
            wavs[0].replace(out)
        else:
            args = [x for w in wavs for x in ("-i", str(w))]
            studio.ffmpeg(*args, "-filter_complex", f"amix=inputs={len(wavs)}:normalize=0", "-c:a", "pcm_s16le", str(out))
            for w in wavs:
                w.unlink()
        (folder / f"{film}.words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0))
        print(film, f"{n / SR:.2f} s")
        print("  " + "  ".join(f"{w} {a:.2f}-{b:.2f}" for w, a, b, _ in words))


if __name__ == "__main__":
    main()
