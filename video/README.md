# MTC videos

Launch films for MTC, animated in code with [Remotion](https://remotion.dev) using the
`launch-motion` skill (`.claude/skills/launch-motion`). Every frame is a pure function of
the frame number.

## Storyboard (`src/design/story`)

The next hiring film, designed before it is animated: ten beats in MTC's own look (white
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
npm run render:landscape          # out/mtc-hire-16x9.mp4
npm run render:vertical           # out/mtc-hire-9x16.mp4
npm run render:launch:landscape   # out/mtc-launch-16x9.mp4
npm run render:launch:vertical    # out/mtc-launch-9x16.mp4
node scripts/stills.mjs           # key-frame stills with the safe-zone overlay, in out/stills
```

The render scripts render clean 60 fps frames, then ffmpeg adds motion blur by blending
each frame with the previous one (`tmix`), so ffmpeg must be installed. Stills have no
blur. `remotion.config.ts` points Remotion at this machine's Chromium. On another machine,
delete the `setBrowserExecutable` line and Remotion downloads its own browser.
