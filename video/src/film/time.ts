/*
 * The film's clock, at 60 fps. Every cut sits on a half-second grid (30 frames,
 * 120 BPM) and the whole film is 24 s, twelve bars: any track at that tempo
 * lands on the cuts.
 */
export const T = {
  hook: 0, //      3.0 s  Need a designer, a developer, ...?
  pain: 180, //    3.0 s  Hiring is a full-time job.
  logo: 360, //    1.0 s  four roles become one M
  turn: 420, //    3.0 s  One team. Four disciplines.
  discover: 600, //1.5 s  01
  define: 690, //  1.5 s  02
  create: 780, //  1.5 s  03
  phone: 870, //   2.0 s  the post, in a real hand
  launch: 990, //  2.0 s  04, the site on a real laptop
  clouds: 1110, // 2.0 s  Everything you need. One team.
  end: 1230, //    3.5 s  Hire less. Grow more.
  total: 1440,
};
