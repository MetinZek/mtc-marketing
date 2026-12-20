/** Every client-editable value of the Unpile launch video. */

export const A_TOTAL = 1200; // 20.0 s at 60 fps

export const A_SCENES = {
  pile: [0, 160],
  grind: [160, 440],
  agents: [440, 760],
  payoff: [760, 1000],
  logo: [1000, 1200],
} as const;

export const PRODUCT = "Unpile";

export const A_COPY = {
  tasks: [
    "Update CRM",
    "Export leads",
    "Weekly report",
    "Sync invoices",
    "Chase approvals",
    "Clean up sheet",
    "Reply to vendor",
    "Merge contacts",
    "Update pipeline",
  ],
  openTasks: 200,
  counterLabel: "Open tasks",
  hook: [["200", "tasks."], ["Before", "lunch."]],
  grindWords: ["Copy.", "Paste.", "Repeat."],
  prompt: "Hand off today's busywork",
  run: "Run",
  agents: [
    { name: "CRM Agent", task: "Updating 64 records", color: "#7c5cff" },
    { name: "Data Agent", task: "Syncing 3 sheets", color: "#2fb8ff" },
    { name: "Inbox Agent", task: "Answering 41 threads", color: "#ff8a3d" },
    { name: "Report Agent", task: "Building weekly report", color: "#2fd189" },
  ],
  payoff: [["Zero", "busywork."]],
  tagline: "AI agents for the work nobody wants to do.",
  cta: "Live on Product Hunt",
  url: "unpile.ai",
};

export const A = {
  bg: "#0a0c11",
  bg2: "#11141b",
  surface: "#151923",
  surface2: "#1c2130",
  line: "rgba(255,255,255,0.08)",
  text: "#f4f5f8",
  muted: "#8b91a1",
  accent: "#7c5cff",
  accent2: "#a08bff",
  red: "#ff4d5e",
  green: "#2fd189",
};
