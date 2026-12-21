// "Your creative team": every number, word and beat of the video lives here,
// so a client revision is a one-line change. Frames are at 60 fps.

export const TOTAL = 1200; // 20.0 s

export const SCENES = {
  hook: [0, 180], // 1 · inbox floods with applications
  problem: [180, 480], // 2 · 4 hires, 4 salaries
  product: [480, 840], // 3 · MTC runs the whole flow
  payoff: [840, 1020], // 4 · done, zero hiring
  logo: [1020, 1200], // 5 · logo + CTA
} as const;

export type Email = { ini: string; name: string; subj: string; tag: string; t: string };

// Arrival order: the last one lands on top. The last four are the four roles,
// so they end up as the top rows, Designer first, and become the role cards.
export const EMAILS: Email[] = [
  { ini: "SA", name: "Staffing Agency", subj: "Placement fee: $4,800", tag: "Agency", t: "8:02" },
  { ini: "AT", name: "Ava Thompson", subj: "Salary expectations", tag: "Designer", t: "8:15" },
  { ini: "KN", name: "Kevin Nguyen", subj: "Can we reschedule?", tag: "Developer", t: "8:31" },
  { ini: "LD", name: "Liam Davis", subj: "Available from March", tag: "Video", t: "8:47" },
  { ini: "OM", name: "Olivia Moore", subj: "Following up on my application", tag: "Social", t: "9:03" },
  { ini: "NP", name: "Noah Parker", subj: "Portfolio link inside", tag: "Designer", t: "9:12" },
  { ini: "EW", name: "Ethan Wright", subj: "Re: Take-home test", tag: "Developer", t: "9:20" },
  { ini: "CH", name: "Chloe Hall", subj: "My rate is $65/hour", tag: "Social", t: "9:26" },
  { ini: "JB", name: "Jack Bennett", subj: "Reel attached (2.1 GB)", tag: "Video", t: "9:31" },
  { ini: "DB", name: "Daniel Brooks", subj: "Application: Video Editor", tag: "Video", t: "9:35" },
  { ini: "SR", name: "Sofia Ramirez", subj: "CV: Social Media Manager", tag: "Social", t: "9:38" },
  { ini: "JM", name: "Jason Miller", subj: "Re: Web Developer role", tag: "Developer", t: "9:40" },
  { ini: "EC", name: "Emily Carter", subj: "Application: Graphic Designer", tag: "Designer", t: "9:41" },
];
// Arrival frames: faster and faster, like a flood.
export const ARRIVE = [8, 24, 38, 50, 61, 70, 78, 85, 91, 97, 103, 109, 115];
export const UNREAD = 147;

export const ROLES = [
  { title: "Designer", salary: 5000, status: "Interview 3 of 5" },
  { title: "Developer", salary: 7000, status: "No reply" },
  { title: "Social Media", salary: 4000, status: "Counter-offer" },
  { title: "Video Editor", salary: 4500, status: "Starts in 6 weeks" },
];
export const TOTAL_COST = ROLES.reduce((a, r) => a + r.salary, 0); // 20,500
export const ROLE_CLICKS = [334, 362, 436, 456];

// The headline pill. Each state rolls in at `at`; the last one ends at HEAD_END
// and the pill turns into the logo.
export const HEADS = [
  { at: 18, lines: ["HIRING A", "CREATIVE TEAM?"], icon: "mail" },
  { at: 176, lines: ["4 HIRES.", "4 SALARIES."], icon: "warn" },
  { at: 486, lines: ["MEET", "MTC."], icon: "m" },
  { at: 842, lines: ["YOUR WHOLE TEAM.", "ZERO HIRING."], icon: "check" },
] as const;
export const HEAD_END = 1024;

export const PROMPT = "Launch my brand";
export const TYPE_AT = 566;
// Frames between keystrokes: uneven, like a real person typing.
export const TYPE_GAPS = [3, 2, 4, 3, 3, 2, 5, 3, 2, 3, 4, 2, 3, 3];
export const START_CLICK = 626;
export const STEPS = ["Brief", "Strategy", "Design", "Launch"];
export const NODE_AT = [652, 694, 736, 778];
export const TEAM = ["Design", "Web", "Social", "Video"];
export const CHIPS = ["Inbox", "1 team", "Launched"];

export const TAGLINE = "Your creative team, on demand.";
export const CTA = { label: "Book a free call", url: "mtcmarketing.co" };

// Rings that ripple through the background on every beat.
export const PULSES = [0, 334, 362, 436, 456, 500, 626, 778, 1080];

export const K = {
  bg0: "#3d66ff",
  bg1: "#2147f2",
  bg2: "#1532d4",
  text2: "rgba(255,255,255,0.74)",
  text3: "rgba(255,255,255,0.56)",
  ink: "#1d3fe6",
  pink: "#ff6b9c",
  mint: "#72ffc6",
  violet: "#8a6bff",
  cyan: "#2b8cff",
};
