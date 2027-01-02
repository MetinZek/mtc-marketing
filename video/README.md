# MTC videos

Launch films for MTC, animated in code with [Remotion](https://remotion.dev) using the
`launch-motion` skill (`.claude/skills/launch-motion`). Every frame is a pure function of
the frame number.

## The promo film (`src/film`)

The hiring story, animated: 32.5 seconds, with a voice, a fast beat and sound effects. Every scene change sits on a
quarter-second grid, so a track at 120 BPM lines up.

- `MTC-Film-16x9`: 1920 × 1080, 60 fps
- `MTC-Film-9x16`: 1080 × 1920, 60 fps

Both have the same scenes, on the same clock. `useLay` tells a scene which one it is in, and
every place that depends on it reads `v ? tall : wide`: change one side and the other film
stays as it is.

| Scene | Seconds | What happens |
| --- | --- | --- |
| `Hook` | 0–3.5 | Four chairs drop into an empty room, one for each role you would have to hire |
| `Pain` | 3.5–7 | The camera pulls back: the chairs are the picture on a job post with 214 applicants, then "Hiring is a full-time job." All of it begins to shrink, on a photo large enough to keep filling the frame, and a hard cut ends it |
| `Turn` | 7–11.5 | The MTC logo lands, whole, and at once makes room for "One team. Four disciplines." over the meadow. The hand comes in and heads for the card, and the moment it is there a hard cut takes us close: the four roles select themselves as it passes over them, and one click on the glass "Start a project" button opens the next scene |
| `Steps` | 11.5–19.5 | Discover, Define, Create, swiped by the hand, each page at one size. MTC speaks on the call, in small waves of light along the outline of its tile, while the rest of the card steps back. The hand ticks the last line of the plan, then taps the post and the camera dives into its picture |
| `Phone` | 19.5–23 | Out of the same picture: the post in a real hand, a like, a message |
| `Launch` | 23–28.5 | The site is live on a laptop. The rocket comes in from the side, leaning, and flies to the middle; the camera goes with it along the same line, through the clouds: "Everything you need. One team." Then it turns its nose up and flies straight up into space |
| `End` | 28.5–32.5 | Space: "Hire less. Grow more.", the logo, "Start a project", mtcmarketing.co |

How it moves, measured on the client's reference film and settled over eight rounds of feedback:

- The camera moves in speed ramps (`ramp`, `rig`): it stirs, rushes for a few frames, and lands
  long and soft.
- One thing at a time. What matters (the promise, the button, the voice, the message) has the
  frame to itself for about a second. The rest comes in around the moves, and the logo is brief.
- What leaves goes quicker than what comes. A swipe (`flick`) clears the page in 13 frames.
  It is only a swipe: nothing grows or shrinks before, during or after it.
- A scene changes in the middle of a move, and both sides of the change go the same way. From
  the whole team to its close-up it is a plain cut, and the hand is the reason for it: we see
  where it is going first, and the cut comes as it gets there.
- Between two photographs (`Slide`) it is one swipe, as quick as the ones between the steps and
  out of focus halfway, with a wide stretch where the one fades into the other. No edge shows,
  and never a bare background.
- From the logo on, everything goes in a straight line: the camera, the cards, the pages, the
  rocket and its smoke. Only the hand travels on arcs (`bend`). The client saw arcs on
  anything else as shaking.
- The rocket goes where its nose points, always (`ahead`). It flies in leaning to the right,
  from the corner to the middle, and the camera climbs along that same line (`line`, a flatter
  one in the wide film). Before we leave for space it turns its nose up (`lean`), and off it
  goes, straight up.
- The ending has a single move (`ascent`): planet and headline come to their place together and
  stay there. The rest lights up where it stands.

Scene starts live in `time.ts` and each scene's beats in its own `B`. `kit.tsx` holds the
motion language, `Glass.tsx` the glass button and `photos.ts` the client's photographs.
Moving pieces go through `Put` or `Pop`, which give each one its own layer: without it Chrome
lines text up with whole pixels, and slow moves tick instead of gliding.

`scripts/film.mjs` renders it with real motion blur: a frame is drawn up to 48 times across
half of its length, depending on how quick it is, and averaged. `--ids=9x16` renders one format,
about 15 minutes on four cores. After an edit, `node scripts/film.mjs --redo=840-920` draws only
those film frames again and keeps the rest from `out/film`.

### Its sound

```bash
pip install kokoro-onnx onnx numpy scipy soundfile
python3 -B scripts/voice.py    # the voice: out/voice/<voice>.wav
python3 -B scripts/music.py    # the music: out/sound/music.wav
python3 -B scripts/sound.py    # the effects, the mix, and out/mtc-promo-<format>-<voice>.mp4
```

Three steps, under two minutes together, and the picture is never touched: the films with sound are
written next to the silent ones.

- `voice.py` reads the script. She talks all the way through, and everything from the logo to the
  end is a single reading: lines read one by one sound like a machine that starts over each time.
  The words are at the top of the file, written to be over their scene at the voice's own speed;
  commas keep the voice running where a full stop would let it fall. The script finds the tempo that
  ends each reading on time and shortens the pauses to a breath, so after a change of words look at
  the times it prints. The woman (`heart`) is the one in the film: her own colour, and a way of
  speaking (`MANNER`) mixed from three voices, livelier and with a firm end on every sentence. The
  click, the tap on the post and the rocket each fall into a pause of hers. A man (`michael`) is
  there too, but he is slower and has to hurry with these words.
  They are computer generated, by Kokoro (Apache 2.0, free for commercial work). Any other recording
  works as well: save it as `out/voice/<name>.wav`, on the film's clock, and `sound.py` does the rest.
- `music.py` is the beat, written for this film, so nobody else has a right in it: drums, claps and
  one low note, fast and without a melody. (A calm score with piano and strings came first, and the
  client turned it down: he wants pace, something that fits the cuts, and not much of it.) `SCORE` is
  the whole beat as text, two seconds a line and a sixteenth a step, on the seconds of the film. Every
  scene starts on a hit, a short fill runs into the cut, and the beat steps back for the click, the
  tap and the rocket. Over the four chairs it follows the chairs (`HOOK`). `KIT` is the mixing desk.
  The drums are single hits from
  [Sonic Pi](https://www.npmjs.com/package/supersonic-scsynth-samples) (CC0), the clap, the bass and
  the risers are made in the script. No loops out of a library: platforms recognise those and may
  take the film for somebody else's song.
- `sound.py` puts an effect on every move that matters, from
  [SFX Kit](https://www.npmjs.com/package/@fastmotion/sfx) by Wyzowl (320 studio recordings, CC0).
  `CUES` lists them by scene, on the clock of `time.ts`. The effects step back while the voice
  speaks. The notes are all in C, and -14.5 LUFS is right for a phone. The music lies about 19 dB
  under the voice; `MUSIC` makes all of it louder or softer. Any other track works too: save it as
  `out/sound/music.wav` (48 kHz, stereo, as long as the film, about -20 LUFS).

The four chairs are cut out of the client's photo, each with its shadow, by
`python3 scripts/chairs.py <folder with the photos>` (needs Pillow and NumPy).

### Its materials, for posts

The film taken apart, for designs made elsewhere: photos without text, chairs, rocket, hand,
button, emojis, tags, cards and titles as transparent PNGs, the logo, the fonts, and a still of
every scene with and without the hand.

```bash
node scripts/materials.mjs [name,name,...] [--public=<dir>]   # draws them into out/materials
python3 scripts/materials.py <folder> --photos=<original photos> [--extra=<folder>]
```

`src/film/Materials.tsx` lists the pieces under the names of their files. They are the film's own
components at rest, one a frame, at three times their size. The second script cuts them out,
checks that nothing was clipped, adds the photos, the logo and the fonts, and lays it all out on
one sheet. The set that was handed over, with its `info.md` (texts, colours, sizes, shadows, the
button as CSS), is in the project's files under `mtc-promo-video/materialet`. Two things in it
were made once, by hand, outside this repo: the loose chairs at four times the photo's size and
the emojis at 1024 px (`--public` draws with those, `--extra` adds them).

## The BalkanBee film (`src/balkanbee`)

How we made a client's brand, in 20 seconds, for Reels, Facebook and LinkedIn: `BalkanBee-9x16`,
1080 × 1920, 60 fps, with a quiet beat and four soft sounds, no voice.

| Scene | Seconds | What happens |
| --- | --- | --- |
| `Ideas` | 0–2 | "A marketplace for the whole Balkans." Its full stop is a small yellow cell |
| | 2–6 | The full stop grows into the first idea. Package, honeycomb, bee and chat make room for one another, so the picture is symmetrical at any moment |
| | 6–8.5 | All four have the same outline: they fall together, turn into the construction drawing and get their colours. "Four ideas. One logo." |
| | 8.5–10.5 | The logo's yellow fills the frame, then the dark comes out of the symbol, then yellow again: "#FDBF0F", "#231F20", "Aa" |
| `Shown` | 10.5–14 | The yellow draws in to a card, and the phone comes up in it: "Then we designed the app." |
| | 14–17 | The same card, one picture pushing out the last: "Built for trade." |
| `End` | 17–20 | The app's icon on the watch opens, and its logo comes to its place. "Brand by MTC", and our logo last |

What the client asked for, and what holds for any change: white is the main colour and yellow the
accent; one idea a scene; everything stays 150 px off the sides, 250 px off the top and 350 px off the
bottom; a soft fade, a small rise and a light blur, never a bounce; a moment of calm, then a quick move
that lands softly. The logo's paths in `logo.ts` are the brand's own and stay untouched. The app is
only shown on the pictures we have of it, and the film says that we *designed* it: who programmed it
was never confirmed. No numbers and no "biggest marketplace" either.

```bash
python3 -B scripts/balkanbee.py                # photos, phone, lettering: public/balkanbee and type.ts
node scripts/film.mjs --ids=balkanbee          # out/balkanbee-9x16.mp4, about six minutes
python3 -B scripts/balkanbee_sound.py          # out/balkanbee-9x16-sound.mp4, the picture untouched
```

The words are outlines (TeX Gyre Adventor, the free look-alike of the brand's ITC Avant Garde), so to
change one, change it in `LINES` of the first script and run it again.

## The BalkanBee film, flat and in 3D (`src/bee3d`)

The same story after two answers from the client. The first film was flat, and they wanted things to
move in space, the music to fit what moves, and of all the mockups only the watch. So everything was in
3D, and that was too much: "make a mix", and the bee that flew in 3D was not liked at all. Hence the rule
of this film: a thing you can touch is in 3D (the carton, the phone, the parcels), a drawing is flat (the
four ideas, the logo, the colours, the type). 20 seconds, 1080 × 1920, 60 fps.

| Seconds | | What happens |
| --- | --- | --- |
| 0–2 | 3D | A carton comes down turning, stands and is taped. "A marketplace for the whole Balkans." |
| 2–3 | 3D to flat | It turns its corner to us and loses its shadows. A cube seen from there is a hexagon with three lines, as on the brand's sheet: "package" |
| 3–4 | flat | The hexagon is a cell, and six more come out from behind it: "honeycomb" |
| 4–5 | flat | One is left and comes apart into three, with their names: "head", "left wing", "right wing". "bee" |
| 5–6 | flat | A dark one opens over them, with a tail and three dots: "chat" |
| 6–8 | flat | "Four ideas." are dealt like cards, slide together under the construction lines, and are "One logo." |
| 8–10 | flat | Into its yellow, "#FDBF0F". A white hexagon opens, "Aa", and in that a dark one, "#231F20" |
| 10–14 | 3D | The dark was the screen of a phone. The login screen puts itself together, a tap, the phone turns round once and is the home screen. "Then we designed the app." |
| 14–16 | 3D | Four parcels in the brand's colours land around it. "Built for trade." |
| 16–17.5 | photo | The camera whips up to the watch. The app's icon on it opens |
| 17.5–20 | flat | Its logo rises to its place. "Brand by MTC", and our logo last |

There is no Remotion in this one. It is drawn with WebGL (three.js) in the browser by `studio.ts`, a
photo studio of its own: a frame is the mean of 32 to 96 quick pictures, and in each of them the clock,
the lens, the lamp and the ceiling stand somewhere else. That is where the motion blur, the soft
shadows and the smooth edges come from. It runs on the processor, about a second and a half a frame,
less where it is flat. The flat parts (`ideas.ts`, `colours.ts`, `ending.ts`, the type) lie on the
studio's `page`, in pixels of the picture, and take over from the 3D on the frame where both are the
same picture.

```bash
python3 -B scripts/bee3d.py          # from our case study: the watch lifted off its ground, the app's pictures straightened
node scripts/bee3d-screens.mjs       # the two app screens, drawn again layer by layer from their photos
node scripts/bee3d.mjs               # out/bee3d-9x16.mp4, about half an hour
node scripts/bee3d.mjs --look=0-480/8 --scale=0.25     # a sheet of frames, in seconds
node scripts/bee3d.mjs --redo=840-920                  # after an edit: only these frames
python3 -B scripts/bee3d_sound.py    # out/bee3d-9x16-sound.mp4, the picture untouched
python3 -B scripts/pops.py out/bee3d-9x16.mp4 --calm   # what appears or vanishes in one frame
```

The last one is worth a run after every render, for any of the films. The client sees every pop, and
in a sheet of stills there are none.

`clock.ts` holds the film's clock and every moment at which something arrives. The film is at 120 beats
a minute, a beat is 30 frames, and `bee3d_sound.py` plays a drum on each of those moments. The air
around a move is measured from the finished picture. Whoever moves a hit in `clock.ts` moves it in the
beat too (`SCORE`).

The app's screens show what our photos of it show and nothing else. The lower part of the home screen
is on none of them: that is why a parcel stands in front of it.

## The kinetic films (`kinetic`)

Two films about MTC for social media (16:9, 1920 x 1080, 60 fps, a good 30 seconds each), with a voice and
without music. One shot each, no cuts, and nothing in them ever stands still: one thing becomes the next, the
voice talks from the first second to the last, and the words on the picture are its words.

| Film | Idea |
| --- | --- |
| `stop` | A thumb flies past a hundred posts that all look the same, until one of them makes it stop. Make them stop, with MTC |
| `night` | It's two in the morning, you sleep, and your website says hello, shows your work and books the call. Sleep well, with MTC |

They live in the world of the promo film: its photographs, cards, glass button, hand, stickers and colours (the
finished pieces are in `media`), and the MTC icon as the one who speaks. Three rules hold for every next one:
our own brand and never somebody else's look, never a ball or a circle as the hero (the icon is a blue square with
round corners, its gradient may flow), and never a pause in picture or voice. An earlier version, five films of 15
seconds with a blue ball, is in the history of this folder and was turned down for just that.

**Quick test** (`films/quick.py`, 27 s, 16:9, January 2027) is the newest: one long sunny studio in 3D with four small tests
that everybody passes, so the one who watches feels clever. `blender/shapes.py` cuts our type into outlines,
`blender/quick.py` is the whole world with its one camera move (Blender as a Python module, Cycles on the CPU, about 3.6 s a
picture at 1600 x 900). It is rendered once, with guessed word times (`voice/quick.story.json`):

    for k in 0 1 2 3; do env/bin/python -B blender/quick.py FOLDER 1600 900 4 --frames $((k*2)) 1606 8 & done; wait
    python3 -B blender/between.py FOLDER --check    # pairs that are too far apart: render the odd pictures there too
    python3 -B blender/between.py FOLDER            # every picture at 60 a second, bent to the times of the real voice
    python3 -B render.py quick                      # the words on top

A new voice (`voice/take_times.py quick take.wav`) needs only the last two steps, no new 3D.

**Look twice** (`films/twice.py`, 25 s, 16:9, January 2027): the full stop of every sentence is our blue
square, and nobody sees it until the text says "you missed something. Look again." and all sentences run back through it.
At the end it is the MTC icon. `films/silk.py` makes the warm folds inside some letters. The voice comes from Google AI Studio:
`voice/take_times.py twice take.wav` fits its rests and writes the word times (read by hand in `voice/twice.rests.json`).

**Don't read this** (`films/play.py`, 30 s, 16:9, January 2027) was the one before (its eye and its laughing voice were turned down): a text that plays with its reader. Letters
change places once ("read" becomes "dare"), after that the words come and go simply (`cloth.py`). Their eye photo
(`media/eye.jpg`) is the big picture behind the letter o and shines through some letters. Out of its pupil comes our blue
square, still without the M: it hops, shakes its head, opens as a window (`PATH`, `WIN`, `square`) and gets its M at the
end. The voice comes from Google AI Studio; `voice/play_times.py take.wav` cuts laughs and breaths, fits the rests, makes
everything after the intro a little faster and writes the word times.

**Follow the line** (`films/follow.py`) stopped after a sample of 9 s (the wave belongs into the text). One glossy black line bends like
a wire (`wire.py`) and goes from letter to letter by melting into a wave; the words float on the same wave. Its voice
talks as one talks to a friend (`voice/friend.py`).

**Almost** (`films/almost.py`, 21 s, 16:9, January 2027) was turned down (too much "almost"): clean and white, real-looking 3D things next to
plain words. The things are see-through picture sequences from `kinetic/blender` (its README says how to make them);
its voice comes from a described person (`voice/people.py`, then `voice/finish.py`; jobs in `voice/almost.jobs.json`).
All movements hang on `voice/almost.words.json`, so another voice only needs a new render.

They are not Remotion. A film is a Python file in `kinetic/films` with `draw(c, t)`, the whole picture at any
moment. `kit.py` holds what they share. Words come and go like a wave runs through them (`surf`), melt into a
blue wave and rise out of it as another word (`melt`, for two words that begin alike: same, stop), and a wave
can carry the next scene in (`tide`). `icon` is our icon with its gradient alive and the voice as small waves on
its outline; openings are rounded squares (`iris`). `render.py` adds up 3 to 28 moments for every frame in linear
light, which is the motion blur.

```bash
cd video/kinetic                              # needs: pip install skia-python numpy pillow scipy fonttools uharfbuzz
python3 -B voice.py stop                      # voice/stop.json > voice/stop.wav and the second of every word
python3 -B check.py stop                      # half a minute: does anything jump, is an edge bare, does it stand still?
python3 -B render.py stop                     # out/stop.mp4, 10 to 15 minutes
python3 -B render.py stop --sheet 2 5 0.1     # a contact sheet of seconds 2 to 5
python3 -B render.py stop --still 3.4         # one frame in full size
python3 -B ../scripts/pops.py out/stop.mp4 --calm   # does anything appear or vanish in one frame?
python3 -B ../scripts/still.py out/stop.mp4         # does it ever stand still?
```

Every movement is tied to a word (`V("website")`, `V.row(...)`), so a changed text in `voice/<film>.json` moves
the picture with it. The voice files are not in git: `voice.py` makes the same ones again. It speaks with
Supertonic 3 (Supertone, OpenRAIL-M), a voice of our own mixed from two of the model's, cuts every rest to about
a tenth of a second and takes the times of the words from Whisper (pip install onnxruntime faster-whisper).
Fonts: Inter (OFL).

## Storyboard (`src/design/story`)

The promo film, designed before it was animated: ten beats in MTC's own look (white
ground, pastel glows from the four discipline colours, Inter type, stickers, 3D emojis and
product UI), each laid out for 16:9 and for 9:16 inside Instagram's safe zone.
`Story-16x9` and `Story-9x16` show beat n + 1 on frame n.

```bash
node scripts/stills.mjs 0,1,2,3,4,5,6,7,8,9 --clean --ids=Story-16x9,Story-9x16 --scale=1
python3 scripts/board.py   # out/design: storyboard-16x9.jpg, storyboard-9x16.jpg, MTC-storyboard.pdf
```

Beats 2, 3, 7 and 8 play on the client's photographs (`public/story`, set up in
`src/design/story/photo.tsx` with each device's screen in photo pixels). A format whose
photo is still `null` keeps the white ground.

The emojis in `public/emoji` are Microsoft's Fluent Emoji (MIT, licence in that folder).

## "Hire less. Grow more." (`src/hire`)

A 20-second film for an American audience, told in the visual language of the client's
reference film: white space, one element at a time, brand-colour glows that bloom on each
click, a big hand cursor, whip zooms, depth blur and a camera that never stops.

- `MTC-Hire-16x9`: 1920 × 1080, 60 fps
- `MTC-Hire-9x16`: 1080 × 1920, 60 fps. Key content stays inside the Instagram Reels safe
  zone (14% top, 35% bottom, 6% sides clear)

| Shot | Frames | What happens |
| --- | --- | --- |
| A · The pain | 0–506 | A mail icon floods to 147 unread → "Hiring" → four applications load (designer, developer, social media, video editor) → the last one opens into an offer email that types itself → whip zoom to Send: "4 salaries · $20,500/mo" → the hand hesitates, then deletes it |
| B · MTC | 506–700 | The MTC "M" builds itself from four strokes on the brand blue, condenses into the app tile, the MTC popup checks in the whole team, close-up click on "Start project" |
| C · Working | 700–750 | A dark widget counts Day 1 → 14 |
| D · Delivered | 750–880 | The client's new website on a laptop, push in, match cut to the delivery card |
| E · Together | 880–1016 | "Your brand 🔗 MTC", then the project page and the client's comment |
| F · Payoff | 1008–1200 | "Hire less. Grow more." types itself, then the end card: white MTC logo and "Book a free call · mtcmarketing.co" |

All copy, colours and beat timings live in `src/hire/config.ts`. The two photos (a sky
behind the email, a laptop on a desk) come from the client: drop them in `public/hire/` and
set `PHOTOS` in the config. Until then the slots show a plain gradient and a vector laptop.

## "Less noise. More brand." (`src/launch`)

The earlier portfolio film (`MTC-Launch-16x9`, `MTC-Launch-9x16`). Summit Balkans and Pixel
Print are left out on purpose. Copy and timings live in `src/launch/config.ts`.

## Run

```bash
cd video
npm install
npm run studio                    # live preview in the browser
npm run render:film               # out/mtc-promo-16x9.mp4 and out/mtc-promo-9x16.mp4
npm run render:landscape          # out/mtc-hire-16x9.mp4
npm run render:vertical           # out/mtc-hire-9x16.mp4
npm run render:launch:landscape   # out/mtc-launch-16x9.mp4
npm run render:launch:vertical    # out/mtc-launch-9x16.mp4
node scripts/stills.mjs           # key-frame stills with the safe-zone overlay, in out/stills
```

The older films render clean 60 fps frames, then ffmpeg adds motion blur by blending each
frame with the previous one (`tmix`). Every render needs ffmpeg installed. Stills have no
blur. `remotion.config.ts` points Remotion at this machine's Chromium. On another machine,
delete the `setBrowserExecutable` line and Remotion downloads its own browser.
