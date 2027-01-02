# Keynote: art direction

Third redesign of mtcmarketing.co (branch `claude/redesign-apple`). Brief from
the owner: an award-quality redesign inspired by dovvstudio.com, showcasing
MTC's work, Apple-like, minimal colour, set in Inter, and as good on a phone as
on a desktop.

**Iteration 2** (owner's feedback, 2026-10-25): the opener becomes a type-led
hero with stickers and the client logos instead of the film stage; the brand
assembly goes (too little material for it) and so do the process cards; the
night chapter opens with a paragraph that lights up as you scroll, over thin
glass squares; client words get a Dovv-like slider; the journal becomes the
ruled list from the Scroll Craft redesign. The navigation (top bar, then the
bottom dock) stays as it was.

**Iteration 3** (2026-10-26): black and white felt too serious, so the
stickers take MTC's four colours with a Dovv-like shine, and two are 3D emojis
(eyes and a rocket in the hero; a speech bubble and a waving hand in the
footer). The glass squares get the material of a clear-glass reference: small
rounded corners, a slightly thicker bevelled slab, light inside the faces,
bright edges and only a faint cool tint. On touch screens the letter effect
plays by itself as a slow drift. The footer's "Let's talk." gets the hero's
treatment, like Dovv's "SAY HELLO".

**Iteration 4** (2026-10-26): to move further from Dovv, "Made in Kosovo" (too
close to Dovv's "Made in Argentina") and the disciplines sticker become
"Say hi!" and "Ready when you are". Projects are presented with their own
description in calm, larger text, with "View case study" and "View live
site", on the homepage and the case studies. Two playful ideas of MTC's own:
a glass lens that follows the pointer over project pictures, and glass
squares that break when tapped and grow back. Fixed: the stickers' shine
leaking at their corners, and panes that could pass through each other.

**Iteration 5** (2026-10-27, getting ready to launch): the lens becomes very
small (a loupe of 56 to 84px) and works on every picture on the site: the
work tiles, the case-study cover, gallery and next-project pictures, and the
journal's covers. The homepage tiles drop the description again (it stays on
the case studies). The footer's speech-bubble emoji becomes a "hey!" bubble
sticker in MTC's amber. A full phone pass found no page wider than a 360px
screen.

**Iteration 6** (2026-10-27, launch checklist): the header's pages sit exactly
in the middle of the bar. "LET'S TALK." closes the homepage only, and its row
keeps just the email copy, email and phone (no second call to action, no
place and time). The Studio page is switched off (`studioPageEnabled` in
`src/config/site.ts`; it answers 404 and leaves every menu and the sitemap).
The brief's "What do you need?" chips take the four discipline colours, and
the form's fields focus with an ink edge instead of blue. Legal and privacy:
a refund policy, a legal notice with the business details and credits, a
"Your data" request page, a rewritten privacy policy and cookie policy, a
cookie banner for Google Analytics and the Meta Pixel (neither loads without
consent, or without its ID), a 16+ / Privacy Policy tick on the contact form,
deletion of messages in /admin, and darker greys wherever the faint ones were
used for text.

**Iteration 7** (2026-10-27): the lens becomes the mouse pointer. With a mouse
or trackpad a small square of the lens's glass replaces the pointer on every
page: 24px, growing to 32px over anything that can be clicked (and over the
breakable glass squares), a touch smaller while pressed, and the usual caret
in text fields. Over a picture it turns into the magnifying lens, now 32px
everywhere (it was 56 to 84px). Phones, reduced motion and forced colours
keep their usual pointer. A zooming version of the cursor (an SVG
displacement filter on its backdrop, Chromium only) was tried at 1.25x
with a colour split: at this size the resampled page showed stretched,
coloured pixels. It came back as a very slight zoom only (about 1.05x, no
bend, no colour split, `glass-refraction.ts`).

**Iteration 8** (2026-10-29, owner's words): the headline becomes "Oh look,
you found us" (German "Oh, Sie haben uns gefunden", Swedish "Åh titta, du
hittade oss"). On phones its words take the largest size at which they wrap
into three lines at most ("OH LOOK, / YOU / FOUND US"), because one short
word per line ran five lines tall and pushed the actions off the first
screen. The glass is now for the mouse only: on touch screens the lens no
longer drifts over the pictures (the owner found a lone square of glass
over a photo odd without a pointer to follow). Client words carry the
clients' real quotes, the company leading with the service under it until
their names are in. The owner then rewrote the page's copy in their own
words: the hero line under the headline ("Creative thinking. Digital
doing."), the work and journal headings, the "How we work" paragraph and
its four stages, and the four service summaries.

**Iteration 9** (2026-10-29, the site's health, measured with PageSpeed on
the live site: mobile performance 80, accessibility 96). Phones were doing
5.3 s of style and layout work in the test, nearly all of it the letter
drift restyling the headline on every frame; it also looked jittery, as a
thinner Inter letter is a narrower one and the centred lines slid about. So
the letters hold still on touch screens, and every letter now keeps a box
of fixed width, which keeps the lines still under the pointer too. The
work tiles' unveil was a clip-path, repainting the frame (film and all) on
every frame of the scroll: it is a transform now, with a mouse only. The
stickers' shine no longer drifts by itself on touch screens (a non-
composited background animation), cover films wait for the page's load
event, the stylesheet is inlined into the HTML (`inlineCss`), the unlit
words of the night chapter's paragraph rise from 16% to 40% (3.4:1, enough
for text that size), and each "View live site" link names its project.

**Iteration 10** (2026-12-20, owner's words: take the glass out, the site is
heavy and freezes). All of the glass goes: the squares behind "How we work",
the glass cursor and the lens over the pictures, and with them three.js and
WebGL (a 560 KB script, two canvases and their shaders, loaded as the night
chapter came near or the mouse first crossed a picture). The night chapter
is the paragraph and its stages on the plain black ground, and the mouse is
the usual pointer again. Measured in headless Chrome at 1920 × 1080 with a
mouse, scrolling the whole homepage now takes about a quarter of the
main-thread time it did, with no frame over 50 ms (there were 51). The
hero's letters keep their effect but step through weights 25 apart: each
new weight was a new instance of the font to build and shape, nearly every
frame, and that took more time than the rest of the effect together; with
the steps, the mouse over the headline costs well under half of what it
did. The stickers' shine is set on the stickers rather than on the whole
hero (which restyled every letter on every mouse move), and the client
logos are kept 320px wide (they show at 128px at most; the full-size files
were a quarter of a megabyte, fetched first thing).

**Iteration 11** (2026-12-20, owner's choice from three ideas for the black
part): the night chapter's ground arrives as a card, as wide as the project
tiles above it and with large corners (48px; 28px on phones, where it sits
half a gutter in), opens out to the full page with square corners as its top
edge climbs the screen, and folds back into the card as it leaves. Only
transforms move: the fill widens, and four corners in the page's white
follow its edges and shrink away. A clip-path version was tried first: it
repainted the ground on every frame and dropped a few more frames, while
this one costs the same as the old widening sheet (headless Chrome, 1920 ×
1080, a mouse: about 1.75 s of main-thread time over a whole homepage
scroll, before and after, with no main-thread task over 50 ms).

**Iteration 12** (2027-01-02, owner's words: turn the hero's hover effect
into a loop and take the hover away). The headline's letters no longer
follow the pointer: a wave runs through them by itself. It crosses the
headline at an even pace in 3.2 s, from the start of the first line to the
end of the last, thinning the letters near it (reach 2.4 times the font
size, down to weight 200) and filling them back in behind it; after 0.8 s
at full weight it comes back the same way. The first pass waits 2 s, so the
intro plays first. It only runs while the headline is on screen, a timer
waits out the rests, frames come at least 12 ms apart (about every other
frame on 120 Hz screens), and it is computers only as before: still letters on touch screens and with
reduced motion. The sign-off keeps the pointer effect. Measured in headless
Chrome at 1920 × 1080: the wave takes about 60 ms of main-thread time a
second while the headline is in view and nothing once it has scrolled
away; the old effect took about 90 ms a second while the mouse moved over
the headline and nothing otherwise. A loop is not lighter than a hover, it
is simply always on while in view. With the CPU slowed 4×, frames stay at
60 a second with no long tasks.

## What was taken from the references

- **dovvstudio.com**, high-level traits only: a centred, heavy, all-caps
  headline across the full width whose letters thin out near the pointer
  (a variable-font weight effect), tilted stickers on its corners that pop in,
  answer the hover with a spring and can be dragged, real client logos on a
  loop right under the actions, a dark chapter whose paragraph lights up word
  by word, and a quote slider with a filling progress line, arrows and a
  count, and a footer line treated like the headline with stickers around
  it. MTC's own words, facts and logos throughout; Inter instead of Dovv's
  condensed face; stickers in MTC's own colours; licensed 3D emojis instead
  of drawn illustrations; no rating, no counter (no verified figure exists).
- **MTC's Scroll Craft redesign** (the owner's own earlier build): the
  journal's ruled list with the four-colour line on hover.
- **Dovv's case-study overview**: the calm way a project is described (a
  plain paragraph a step above body size, then "View Live Site").

## Visual thesis

**Work, presented like product.** A quiet monochrome stage (white, Apple grey
`#f5f5f7` and one deep black chapter) where MTC's real projects are unveiled
one at a time, at scale. The only saturated colour is the work itself, the
logo's blue as the interface accent, and the four discipline colours where
the page plays: the stickers and the journal's hover line.

## Hero focal asset

The **headline itself**: "OH LOOK, / YOU FOUND US" in Inter at weight 900,
fitted so its widest line spans the column (on phones the words wrap, at the
largest size that keeps them to three lines). Each letter is its own box;
on computers a wave runs through the letters by itself, dropping them toward
weight 200 as it passes and filling them back in behind it, across the
headline and back with a short rest in between, each in a box of fixed
width so the line never shifts. It doesn't follow the pointer; on touch
screens the letters hold still. Four stickers sit on
its corners:
"Say hi!" (red to pink), a 3D eyes emoji (for "Oh look", tilted 20° so
its leftward gaze falls on that word), a 3D rocket (launches) and "Ready
when you are" (blue to violet).
The pill above names the agency and its three languages. Static first frame:
everything in place at full weight.

## Type

Inter (variable, with its optical-size axis), self-hosted through `next/font`.

| Role | Size | Weight / tracking |
| --- | --- | --- |
| Hero | fitted to the column (≤168px; ≤96px when wrapping) | 900, caps, -0.035em, 0.9 leading |
| Display 1 | clamp(2.5rem → 5.25rem) | 600, -0.04em |
| Display 2 | clamp(2rem → 4rem) | 600, -0.035em |
| Statement | clamp(1.75rem → 3.75rem) | 600, -0.035em |
| Quote | clamp(1.75rem → 3.5rem) | 600, -0.032em |
| Display 3 | clamp(1.625rem → 2.5rem) | 600, -0.028em |
| Title | clamp(1.25rem → 1.75rem) | 600, -0.02em |
| Lead | clamp(1.125rem → 1.375rem) | 400, muted |
| Body | 17px / 1.55 | 400, -0.012em |
| Meta | 14px | 400–500 |

Eyebrows are sentence case, semibold and grey, used sparingly. No em dashes
anywhere visible.

## Colour

`#ffffff` canvas, `#f5f5f7` mist, `#1d1d1f` ink, `#6e6e73` muted, `#86868b`
faint, `#d2d2d7` hairline, `#000000` night. Accent: the logo blue `#0b45ff` on
light, `#2997ff` on dark. The four discipline colours (`#ff5b47`, `#ffb21e`,
`#12b886`, `#1764ff`) are the `hue-*` tokens: each sticker blends one toward a
brighter neighbour under a white edge and a soft rainbow shine that follows
the pointer (and rests in the middle on touch screens), and the journal's hover line runs
through all four. Errors use `#d70015`.

## Sequence (homepage)

1. **Opener**: pill, fitted headline with stickers, one line, two actions,
   then "Brands we've worked with" between hairlines over the seven real
   client logos on a slow loop. Fills the first screen.
2. **Showroom** (the peak): featured projects as very large tiles, alternating
   a black full-width tile and pairs on mist; with a mouse, each grows to
   full size as it arrives.
   Under each picture: the name, discipline and year, "View case study" and,
   when there is one, "View live site".
3. **Night chapter**: the black ground arrives as a card as wide as the
   tiles and opens out to the full page as it rises (it folds back as it
   leaves). "How we work" as one large paragraph whose words light up as it
   scrolls through, the four stages set small beneath it. Then the four
   disciplines as ruled rows.
4. **Client words**: one quote at a time, set large, its words going from grey
   to ink; beside it a line that fills over eight seconds, arrows and the
   count. Only shows real, published quotes (see Content below).
5. **Journal**: "Worth Knowing" and the five newest notes as a ruled list;
   hover draws the four-colour line and fills the arrow.
6. **Sign-off** (the homepage's footer only): "LET'S TALK." in the hero's
   fitted capitals as the link to the brief (letters thinning near the
   pointer), with a "hey!" speech bubble, a waving hand
   and "Open for new projects" around it; then the email copy, email and
   phone.

Tell-someone sentence: *it's the site where a wave runs through the huge
headline's letters and you can pick the stickers up and move them.*

## Motion

GSAP is the only animation system: the hero's intro (pill, letters in turn,
line and actions, stickers popping in with an overshoot), Draggable for the
stickers (mouse and trackpad only, so touch scrolling is never caught),
ScrollTrigger for the night chapter's ground and the lit paragraph, and
server-split headings that rise in word by word with the unsplit text kept
for assistive technology. The letter weights (`FitLetters.tsx`) go in steps
of 25 so the browser reuses the same few instances of the font: the hero's
wave runs in a small requestAnimationFrame loop only during a pass and only
while the headline is on screen (a timer waits out the rests), and the
sign-off's letters follow the pointer in a loop that stops as soon as every
letter has settled; on touch screens there is no loop at all. **Lenis** is the sole smooth-scroll engine
(chosen over Locomotive Scroll: already in the stack, native scrolling for
sticky and touch, and Locomotive v5 is itself built on Lenis), driven from
GSAP's ticker and feeding ScrollTrigger. CSS handles hover, focus and tap
states, the sticker springs and the quote words. Under
`prefers-reduced-motion: reduce` there is no smooth scrolling, no scrubbing,
no pointer weights, no autoplay and no hidden start state: every section is
in its final state.

## No 3D

There is no three.js or WebGL on the site any more (iteration 10). The glass
squares behind the night chapter, the glass cursor and the lens over the
pictures cost a 560 KB script, two WebGL canvases and their shaders, and
were the heaviest work on the page. Any new effect is worth measuring on an
ordinary laptop before it ships.

## Assets and provenance

All imagery is MTC's own: project stills and cover films (copied from the live
site into `public/media/` on the earlier redesign branch), the seven client
logos from the live site's client strip (kept 320px wide), and the MTC logo
from `public/brand/`. The three sticker
emojis (eyes, rocket, waving hand) are Microsoft's Fluent Emoji 3D (MIT
licence, `public/media/emoji/` with its LICENSE.txt), converted to small WebP
files; the "hey!" bubble is Solar's round chat icon filled with MTC's amber. No generated or stock
imagery, no drawn illustrations. Interface icons are Solar (480 Design,
CC BY 4.0) taken from the Iconify set by `scripts/build-icons.mjs`. No people
are shown.

## Content

Client words come from the CMS and only published ones appear on the site. The
local seed holds the four real quotes the owner sent (Balkan Bee, AS-MED, Leo
Malerbetrieb GmbH, Pixel Print), with the client's logo standing in for a
photo. Until a client's name is in, the company leads and the service sits
under it; with a name, the name leads over "Role, Company". The live site
reads them from its database, where they are entered in /admin. Unpublished
entries show on a development server only (marked "Draft").
