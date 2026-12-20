# MTC launch video

A 20-second promo video for MTC, animated in code with [Remotion](https://remotion.dev)
following the `launch-motion` skill (`.claude/skills/launch-motion`).

- `MTC-Landscape`: 1920 × 1080, 60 fps (website, YouTube, LinkedIn)
- `MTC-Vertical`: 1080 × 1920, 60 fps (Instagram Reels / Stories, TikTok); key content stays
  inside the Reels safe zone (14% top, 35% bottom and 6% at the sides are kept clear)

## Storyboard (20.0 s · 1200 frames)

| # | Scene | Frames | What happens |
| --- | --- | --- | --- |
| 1 | Hook | 0–225 | Six vendor messages pile up, the unread badge counts 0 → 47. "Six vendors. One messy brand." |
| 2 | Problem | 225–435 | One brand, three vendors, three different looks (≠). Camera pans across. "Nothing matches." |
| 3 | MTC fix | 435–795 | MTC brief window: cursor types the brief, zooms in on "Start project", click. Logo, website and social build in one system (=). "One team. Everything matches." |
| 4 | Work | 795–990 | Carousel of real MTC projects. "Brands we've built." |
| 5 | Logo + CTA | 990–1200 | App icon, MTC wordmark reveal, services, "Book a free call", mtcmarketing.co |

"Brightside" is a fictional example client. The projects in scene 4 are real MTC work from `public/media/work`.

## Edit

All copy, colors and scene timings live in `src/config.ts`.

## Run

```bash
cd video
npm install
npm run studio            # live preview in the browser
npm run render:landscape  # out/mtc-launch-16x9.mp4
npm run render:vertical   # out/mtc-launch-9x16.mp4
node scripts/stills.mjs   # key-frame stills with the safe-zone overlay, in out/stills
```

`remotion.config.ts` points Remotion at this machine's Chromium. On another machine,
delete the `setBrowserExecutable` line and Remotion downloads its own browser.

---

# Unpile SaaS launch video (`src/agents`)

A 20-second launch video for an AI-agents product, built with the `launch-motion`
skill from its filled example brief and storyboard. "Unpile" is a placeholder name:
change `PRODUCT` in `src/agents/config.ts`. Brief and storyboard: `src/agents/STORYBOARD.md`.

| Composition | Size | Output |
| --- | --- | --- |
| `Agents-16x9` | 1920 × 1080 master | `out/unpile-launch-16x9.mp4` |
| `Agents-1x1` | 1080 × 1080 cutdown | `out/unpile-launch-1x1.mp4` |
| `Agents-9x16` | 1080 × 1920 cutdown | `out/unpile-launch-9x16.mp4` |

All UI is vector (React/SVG), all audio is synthesized:

```bash
python3 scripts/agents-audio.py   # music bed + click/key/tick sounds → public/agents
npx remotion render Agents-16x9 out/unpile-launch-16x9.mp4
npx remotion render Agents-1x1 out/unpile-launch-1x1.mp4
npx remotion render Agents-9x16 out/unpile-launch-9x16.mp4
node scripts/stills.mjs 120,288,586,700,890,1150 --ids=Agents-16x9   # one still per scene
```
