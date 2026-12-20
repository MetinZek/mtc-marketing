/**
 * Every client-editable value lives here: copy, numbers, colors, timing.
 * A revision should be a one-line change in this file.
 */

export const FPS = 60;

/** Scene frame ranges [start, end). Must add up to TOTAL. */
export const SCENES = {
  hook: [0, 225],
  problem: [225, 435],
  fix: [435, 795],
  work: [795, 990],
  logo: [990, 1200],
} as const;

export const TOTAL = 1200; // 20.0 s at 60 fps

export const COPY = {
  // Scene 1 · Hook
  messages: [
    { from: "Logo designer", text: "Sent logo_v7_FINAL_final.png", color: "#ff9f0a" },
    { from: "Web developer", text: "The site is delayed again…", color: "#30b0c7" },
    { from: "Social freelancer", text: "Which brand colors do we use?", color: "#af52de" },
    { from: "Print shop", text: "Your files are the wrong size", color: "#ff375f" },
    { from: "Copywriter", text: "Is there a brand guide?", color: "#34c759" },
    { from: "Ads manager", text: "Is this the right logo?", color: "#5856d6" },
  ],
  unread: 47,
  hookLine1: ["Six", "vendors."],
  hookLine2: ["One", "messy", "brand."],
  hookAccentWord: "messy",

  // Scene 2 · Problem
  brandName: "Brightside",
  problemLabels: ["Logo · Freelancer A", "Website · Agency B", "Social · Freelancer C"],
  problemHeadline: ["Nothing", "matches."],

  // Scene 3 · Fix
  windowTitle: "New project",
  windowApp: "MTC Studio",
  fieldLabel: "What do you need?",
  brief: "Brightside: a brand, a website and socials.",
  chips: ["Brand", "Website", "Social"],
  button: "Start project",
  fixLabels: ["Logo", "Website", "Social"],
  fixHeadline1: ["One", "team."],
  fixHeadline2: ["Everything", "matches."],

  // Scene 4 · Work
  workHeadline: ["Brands", "we've", "built."],
  work: [
    { src: "work/balkanbee__12-billboard.webp", name: "Balkan Bee" },
    { src: "work/summit-balkans__12-vehicle.webp", name: "Summit Balkans" },
    { src: "work/pixel-print__07-stationery.webp", name: "Pixel Print" },
    { src: "work/d12__09-facade.webp", name: "D12 Construction" },
    { src: "work/asmed__02-dashboard.webp", name: "AS-Med" },
    { src: "work/leo-gmbh__01-homepage.webp", name: "Leo GmbH" },
    { src: "work/balkanbee__09-app-smartphone.webp", name: "Balkan Bee App" },
  ],

  // Scene 5 · Logo + CTA
  tagline: ["Branding", "Web", "Social", "Content"],
  cta: "Book a free call",
  url: "mtcmarketing.co",
};

export const C = {
  blue: "#0b45ff",
  blueLight: "#2b8cff",
  blueTint: "#e9efff",
  ink: "#1d1d1f",
  grey: "#6e6e73",
  line: "#e8e8ed",
  paper: "#f5f5f7",
  white: "#ffffff",
  red: "#ff3b30",
  green: "#34c759",
  // Fictional client "Brightside", consistent palette used after MTC.
  bsCoral: "#ff6b4a",
  bsNavy: "#13203b",
  bsCream: "#fff4ec",
};
