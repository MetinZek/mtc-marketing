/**
 * MTC launch video. Every editable value lives here: copy, colors, timing.
 * Structure follows the reference film beat by beat, in MTC's own visual
 * language (white, MTC blue, the blue → violet → pink glow of MTC's posts).
 */

export const L_TOTAL = 1200; // 20.0 s at 60 fps

/** Five story scenes (hook · problem · MTC · work · logo). */
export const L_SCENES = {
  hook: [0, 150], //      2.5 s  Warning card, red glow → "Fix it"
  brief: [150, 510], //   6.0 s  input over Lamahill photo → Publish close-up
  mtc: [510, 810], //     5.0 s  M builds on gradient → phone app → website
  work: [810, 1020], //   3.5 s  "Your brand 🔗 MTC" → work montage
  end: [1020, 1200], //   3.0 s  "Less noise. More brand." → logo
} as const;

export const L_COPY = {
  warningTitle: "Warning!",
  warningText: ["Your business needs a", "well-designed website."],
  ignore: "Ignore",
  fix: "Fix it",
  placeholder: "What should we build?",
  brief: "Build my brand",
  services: ["Brand identity", "Website", "Social media", "Video"],
  publish: "Publish",
  publishing: "Publishing…",
  live: "Live",
  chipLeft: "Your brand",
  chipRight: "MTC",
  work: [
    { src: "pf/w-balkanbee.webp", name: "Balkan Bee", what: "Brand · App" },
    { src: "pf/w-lamahill.webp", name: "Lamahill", what: "Social · Video" },
    { src: "pf/w-rrufeja.webp", name: "Rrufeja", what: "Campaign" },
    { src: "pf/w-mala.webp", name: "Mala", what: "Brand identity" },
    { src: "pf/w-d12.webp", name: "D12", what: "Brand identity" },
  ],
  comment: { who: "Client", text: "Love it. Ship it." },
  tagline: ["Less", "noise.", "More", "brand."],
  url: "mtcmarketing.co",
};

export const L = {
  blue: "#0b45ff",
  blueLight: "#2b8cff",
  violet: "#7b5cff",
  pink: "#ff5fa8",
  ink: "#111216",
  grey: "#6e6e73",
  line: "#e8e8ed",
  paper: "#f5f5f7",
  red: "#ff3b30",
  green: "#22c55e",
};
