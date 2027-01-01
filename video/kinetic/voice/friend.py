"""
Our own voice (the mix in voice.py), but talking the way one talks to a friend: Chatterbox Turbo (MIT, Hugging Face
ResembleAI/chatterbox-turbo), led by a few seconds of our voice chatting. Our voice is synthetic, nobody is copied.

    python friend.py <model folder> <out folder> text.txt 1 2 3        one take for every seed, about two seconds of work for one

Write the text as it is spoken: short, "hey", "see it?", "and look at you!". Then finish.py makes the voice track.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import soundfile as sf
import torch
from chatterbox.tts_turbo import ChatterboxTurboTTS

import voice

CHAT = ("Yeah, no, I know! So I was just sitting there, right, and I'm like, okay, what am I even waiting for? And then it's Monday again, "
        "and, you know, I still haven't done it. It's kind of funny, actually.")
folder, out, text, *seeds = sys.argv[1:]
lead = Path(out) / "lead.wav"
sf.write(lead, voice.Reader(4)(CHAT, {"F2": 0.5, "F3": 0.5}, seed=3, steps=12, speed=1.05), voice.SR)
loud = ChatterboxTurboTTS.norm_loudness  # newer librosa versions hand over doubles
ChatterboxTurboTTS.norm_loudness = lambda self, w, sr, target_lufs=-27: np.asarray(loud(self, w, sr, target_lufs), np.float32)
model = ChatterboxTurboTTS.from_local(folder, "cpu")
for s in seeds:
    torch.manual_seed(int(s))
    a = model.generate(Path(text).read_text().strip(), audio_prompt_path=str(lead), temperature=0.8).squeeze(0).numpy()
    sf.write(f"{out}/take-{s}.wav", a, model.sr)
    print(s, round(len(a) / model.sr, 2), "s", flush=True)
