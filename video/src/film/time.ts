/*
 * The film's clock, at 60 fps. A scene changes in the middle of a camera rush, and
 * the quickest frame of each rush sits on a half-second grid (30 frames, 120 BPM),
 * so any track at that tempo lands on the cuts. The whole film is 37.5 s.
 *
 * Between two rushes one thing has the frame to itself for a second or so. What only
 * has to be there, a card coming in or the first ticks of a list, happens around the rush.
 */
export const T = {
  hook: 0, //        3.5 s  Need a designer, a developer, ...?
  pain: 210, //      3.5 s  Hiring is a full-time job.
  logo: 420, //      1.5 s  MTC
  turn: 510, //      6.0 s  One team. Four disciplines. The hand picks the team and starts a project.
  discover: 870, //  3.5 s  01, MTC speaks on a call
  define: 1080, //   3.0 s  02, the last line of the plan gets its tick
  create: 1260, //   3.0 s  03, four pieces of work are ready
  phone: 1440, //    3.5 s  the post, in a real hand
  launch: 1650, //   3.0 s  04, the site on a real laptop
  clouds: 1830, //   2.5 s  Everything you need. One team.
  end: 1980, //      4.5 s  Hire less. Grow more.
  total: 2250,
};
