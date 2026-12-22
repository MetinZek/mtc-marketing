/*
 * The film's clock, at 60 fps. A scene changes in the middle of a camera rush, and
 * the quickest frame of each rush sits on a half-second grid (30 frames, 120 BPM).
 * The whole film is 32 s, sixteen bars: any track at that tempo lands on the cuts.
 */
export const T = {
  hook: 0, //        3.5 s  Need a designer, a developer, ...?
  pain: 210, //      3.0 s  Hiring is a full-time job.
  logo: 390, //      1.0 s  MTC
  turn: 450, //      4.5 s  One team. Four disciplines. The hand picks the team and starts a project.
  discover: 720, //  3.0 s  01, MTC on a call
  define: 900, //    2.5 s  02
  create: 1050, //   2.5 s  03
  phone: 1200, //    3.0 s  the post, in a real hand
  launch: 1380, //   2.5 s  04, the site on a real laptop
  clouds: 1530, //   2.5 s  Everything you need. One team.
  end: 1680, //      4.0 s  Hire less. Grow more.
  total: 1920,
};
