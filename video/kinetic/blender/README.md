# The things in our films

Real-looking 3D things, made and lit in Blender (Cycles, no graphics card needed), for `films/almost.py`.

    python3.13 -m venv env && env/bin/pip install bpy          Blender as a Python module (5.3)
    python3 -B labels.py                                       the prints: key label, letter, dial, calendar pages (tex/)
    env/bin/python seq.py phone 80 16                          one see-through picture sequence -> ../out/seq/phone/
    python3 -B tween.py ../out/seq phone                       three pictures between every two -> ../out/seq-4/phone/
    SEQ=blender-output python3 -B ../render.py almost          the film reads the folder in SEQ

Sequences: key, bubble (level), fold and bank (paper plane), page (calendar), storm (its leaves), phone. Sizes and
samples used: key 100 20, bubble 100 20, fold 80 16, page 82 16, storm 100 12, phone 80 16, bank 80 16. About 40
minutes on four cores. `storm` is not tweened: it has its own motion blur, copy it to seq-4 as it is.

- `kitb.py` surfaces, light, camera, mockups (phone, laptop, bag, box, cup, cards, our icon)
- `things.py` key, paper plane, telephone, level, calendar, and `stage()` / `shoot()` for see-through pictures with a shadow
- `white.py chain.py street.py rooms.py glow.py letters.py` the scenes of the ideas of 1 January 2027
- `hdri/` light of real places, from Poly Haven (CC0), by way of the npm package @pmndrs/assets
