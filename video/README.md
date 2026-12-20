# MTC launch video

A 20-second launch film for MTC, animated in code with [Remotion](https://remotion.dev)
using the `launch-motion` skill (`.claude/skills/launch-motion`). It follows the reference
film beat by beat (one element at a time, soft brand glow, hand cursor, extreme close-ups,
depth blur, real camera motion blur, logo burst on a full brand gradient), in MTC's own
visual language: white, MTC blue, and the blue → violet → pink glow of MTC's posts.

- `MTC-Launch-16x9`: 1920 × 1080, 60 fps (website, YouTube, LinkedIn)
- `MTC-Launch-9x16`: 1080 × 1920, 60 fps (Instagram Reels / Stories, TikTok). Key content
  stays inside the Reels safe zone (14% top, 35% bottom, 6% sides clear)

## Storyboard (20.0 s · 1200 frames)

| # | Scene | Frames | What happens |
| --- | --- | --- | --- |
| 1 | Hook | 0–150 | "Warning! Your business needs a well-designed website." (MTC's own post) with a pulsing red glow. The hand clicks "Fix it", the glow turns blue, the camera pushes through the button |
| 2 | Brief + Publish | 150–510 | A glass input over a Lamahill photo: "Build my brand" is typed, the field opens into the brief, the four services tick on. Extreme close-up of **Publish** with depth blur: click, ripple, "Publishing…", "Live" |
| 3 | MTC | 510–810 | The camera dives into the blue: the MTC "M" assembles and draws itself with a glow on MTC's gradient. Then the Balkan Bee app (real film) in a phone, and the Leo GmbH website (real film) in a browser |
| 4 | Work | 810–1020 | "Your brand 🔗 MTC", then the work, one project at a time: Balkan Bee, Lamahill, Rrufeja, Mala, D12, and a client comment "Love it. Ship it." |
| 5 | End | 1020–1200 | "Less noise. More brand." typed word by word, then MTC blue wipes up and the white MTC logo appears with mtcmarketing.co |

All work shown comes from the MTC portfolio (`public/pf`). Summit Balkans and Pixel Print
are left out on purpose.

## Edit

All copy, colors and scene timings live in `src/launch/config.ts`.

## Run

```bash
cd video
npm install
npm run studio            # live preview in the browser
npm run render:landscape  # out/mtc-launch-16x9.mp4
npm run render:vertical   # out/mtc-launch-9x16.mp4
node scripts/stills.mjs   # key-frame stills with the safe-zone overlay, in out/stills
```

The render scripts render clean 60 fps frames, then ffmpeg adds a 180° motion blur by
blending each frame with the next one (`tmix`), so a format takes ~20 minutes on 4 cores
and needs ffmpeg installed. `npm run render:true-blur` uses Remotion's
`@remotion/motion-blur` instead (6 samples per frame, about 7× slower). Stills have no blur. `remotion.config.ts` points Remotion at this machine's Chromium. On
another machine, delete the `setBrowserExecutable` line and Remotion downloads its own browser.
