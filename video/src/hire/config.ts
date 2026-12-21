// "Hire less. Grow more." — the hiring story, told in the reference film's
// visual language: white space, one element at a time, brand-colour glows,
// close-ups and an always-moving camera. All copy and timing lives here.

export const FPS = 60;
export const TOTAL = 1200; // 20.0 s

export const C = {
  white: "#ffffff",
  paper: "#f8f9fc",
  ink: "#0d1017",
  ink2: "#2c313c",
  grey: "#7d8391",
  grey2: "#a9aeb9",
  line: "#e6e8ee",
  fill: "#f2f3f7",
  sky: "#2e9bff",
  blue: "#0a5bfe",
  deep: "#003fff",
  navy: "#04144f",
  red: "#ff3b30",
  pink: "#ff5a7a",
};

// Shot boundaries and key beats (global frames, 60 fps).
export const T = {
  // A · The inbox (pain)
  iconIn: 0,
  badgeIn: 12,
  countA: 16,
  countB: 78,
  pillIn: 96,
  pillOut: 140,
  rowsIn: 134,
  rowClick: 216,
  barType: 240,
  barClick: 272,
  bodyType: 292,
  whip: 350,
  sendHover: 384,
  tip: 390,
  leave: 438,
  trashClick: 478,
  cutA: 506,
  // B · MTC (the fix)
  logo: 506,
  lock: 544,
  toWhite: 564,
  popIn: 576,
  items: 594,
  cursorIn: 612,
  zoom: 626,
  toHand: 648,
  startClick: 662,
  cutB: 700,
  // C · Working
  cutC: 750,
  // D · Delivered
  match: 818,
  cutD: 880,
  // E · Together
  chipL: 890,
  chipR: 896,
  appIn: 930,
  commentType: 962,
  wash: 1008,
  // F · Tagline + end card
  tagline: 1032,
  endCard: 1110,
  cta: 1124,
} as const;

// The two photographs (from the client). Until they arrive, the slots show a
// plain gradient stand-in. Drop the files in public/hire/ and set them here
// with their pixel size, e.g. { src: "hire/sky.jpg", w: 4000, h: 2667 }.
export type PhotoInfo = { src: string; w: number; h: number };
export const PHOTOS: {
  sky: PhotoInfo | null;
  desk: PhotoInfo | null;
  // Laptop screen corners in the desk photo, in photo pixels:
  // top-left, top-right, bottom-right, bottom-left.
  screen: [number, number][] | null;
} = { sky: null, desk: null, screen: null };

export const COPY = {
  unread: 147,
  pill: "Hiring",
  rows: [
    { init: "EC", name: "Emily Carter", role: "Graphic Designer", status: "Interview 3 of 5", tone: "amber", hue: "#ffe2c4" },
    { init: "JM", name: "Jason Miller", role: "Web Developer", status: "No reply", tone: "grey", hue: "#d8e6ff" },
    { init: "SR", name: "Sofia Ramirez", role: "Social Media Manager", status: "Counter-offer", tone: "red", hue: "#fad3de" },
    { init: "DB", name: "Daniel Brooks", role: "Video Editor", status: "Ready for offer", tone: "green", hue: "#d2f0df" },
  ],
  barSubject: ["Offer", "·", "Video", "Editor"],
  mailTitle: "New message",
  to: "daniel.brooks@mail.com",
  subject: "Offer — Video Editor",
  body: "Hi Daniel, \n We'd love to have you on the team. \n Salary: $4,500/month, starting in 6 weeks.",
  tip: { label: "4 salaries", from: 4500, to: 20500 },
  app: "MTC Marketing",
  team: ["Designer", "Developer", "Social media", "Video editor"],
  start: "Start project",
  days: 14,
  site: { brand: "Harbor", nav: ["Menu", "Shop", "Visit"], head: ["Good mornings,", "roasted fresh."], cta: "Order now" },
  card: { title: "Harbor Coffee — Website", meta: "MTC Team · 14 days", tag: "Live" },
  chips: ["Your brand", "MTC"],
  comment: { init: "SJ", name: "Sarah Johnson", when: "2m", text: "This is exactly what we needed" },
  tagline: ["Hire", "less.", "Grow", "more."],
  cta: { label: "Book a free call", url: "mtcmarketing.co" },
};
