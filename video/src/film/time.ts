/*
 * The film's clock, at 60 fps. The big cuts sit on a half-second grid (30 frames,
 * 120 BPM) and the whole film is 40 s, twenty bars: any track at that tempo
 * lands on the cuts.
 */
export const T = {
  hook: 0, //        4.5 s  Need a designer, a developer, ...?
  pain: 270, //      4.5 s  Hiring is a full-time job.
  logo: 540, //      1.5 s  MTC
  turn: 630, //      6.0 s  One team. Four disciplines. The hand picks the team and starts a project.
  discover: 990, //  3.0 s  01
  define: 1170, //   3.0 s  02
  create: 1350, //   3.0 s  03
  phone: 1530, //    3.5 s  the post, in a real hand
  launch: 1740, //   3.0 s  04, the site on a real laptop
  clouds: 1920, //   3.0 s  Everything you need. One team.
  end: 2100, //      5.0 s  Hire less. Grow more.
  total: 2400,
};
