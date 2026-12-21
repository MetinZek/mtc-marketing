// MTC's own design system ("Keynote", from mtcmarketing.co: src/app/globals.css
// and docs/redesign/keynote-direction.md), brought to the video. Work presented
// like product: white and Apple-grey grounds, one deep black chapter, near-black
// ink, the logo's blue as the single interface accent, and MTC's four discipline
// colours where the page plays (the stickers).

export const K = {
  canvas: "#ffffff",
  mist: "#f5f5f7",
  mistDeep: "#e8e8ed",
  ink: "#1d1d1f",
  muted: "#6e6e73",
  faint: "#86868b",
  line: "#e5e5ea",
  lineStrong: "#d2d2d7",
  night: "#000000",
  nightSoft: "#161617",
  nightRaised: "#232326",
  nightLine: "#333336",
  snow: "#f5f5f7",
  snowMuted: "#a1a1a6",
  snowFaint: "#6e6e73",
  blue: "#0b45ff",
  blueStrong: "#0034d1",
  blueTint: "#eef2ff",
  sky: "#2997ff",
  red: "#ff5b47",
  amber: "#ffb21e",
  green: "#12b886",
  hueBlue: "#1764ff",
};

export type Tone = "red" | "amber" | "green" | "blue";

/** Sticker faces: each colour blends toward a brighter neighbour (as on the site). */
export const TONES: Record<Tone, { base: string; fg: string; solid: string }> = {
  red: { base: "linear-gradient(118deg, #ff5b47 0%, #ff6b3d 40%, #ff4f8f 100%)", fg: "#ffffff", solid: K.red },
  amber: { base: "linear-gradient(118deg, #ffb21e 0%, #ffd23f 55%, #ff9b3d 100%)", fg: "#3d2600", solid: K.amber },
  green: { base: "linear-gradient(118deg, #12b886 0%, #4ccf7c 48%, #c3f23a 100%)", fg: "#05301f", solid: K.green },
  blue: { base: "linear-gradient(118deg, #1764ff 0%, #3f7cff 42%, #8f5bff 100%)", fg: "#ffffff", solid: K.hueBlue },
};

/** The four hires the viewer would need, in MTC's four discipline colours. */
export const ROLES: { label: string; tone: Tone }[] = [
  { label: "Designer", tone: "red" },
  { label: "Developer", tone: "blue" },
  { label: "Social media", tone: "green" },
  { label: "Video editor", tone: "amber" },
];

/** Display type, as on the site: Inter, tight, heavy for the hero. */
export const TYPE = {
  hero: { fontWeight: 900, letterSpacing: "-0.035em", lineHeight: 0.9, textTransform: "uppercase" as const },
  statement: { fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.08 },
  title: { fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2 },
  body: { fontWeight: 400, letterSpacing: "-0.012em", lineHeight: 1.45 },
};
