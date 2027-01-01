"""
A voice from a description of a person: Qwen3-TTS 1.7B VoiceDesign (Apache 2.0, Hugging Face Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign).

    python people.py <model folder> jobs.json <out folder>     jobs: [{"name", "text", "how", "seed"}]

"how" describes the person and the feeling in plain words ("sighs, laughs at herself, uneven rhythm, real breaths").
One reading for the whole text, never line by line. On four cores about five seconds of work for a second of sound.
"""
import json
import sys
import time

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

folder, jobs, out = sys.argv[1:4]
model = Qwen3TTSModel.from_pretrained(folder, device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
for j in json.load(open(jobs)):
    torch.manual_seed(j.get("seed", 1))
    t = time.time()
    w, sr = model.generate_voice_design(text=j["text"], language="English", instruct=j["how"], max_new_tokens=j.get("max", 400))
    a = np.asarray(w[0], dtype=np.float32)
    sf.write(f"{out}/{j['name']}.wav", a, sr)
    print(j["name"], round(len(a) / sr, 2), "s in", round(time.time() - t), flush=True)
