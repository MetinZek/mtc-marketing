/*
 * The film's clock, at 60 fps. A scene changes in the middle of a camera move, or on
 * a hard cut, and each of those moments sits on a quarter-second grid (15 frames, half
 * a beat at 120 BPM), so any track at that tempo lands on them. The whole film is 32.5 s.
 *
 * Between two moves one thing has the frame to itself for a second or so. What only
 * has to be there, a card coming in or the first ticks of a list, happens around the move.
 */
export const T = {
  hook: 0, //        3.5 s  Need a designer, a developer, ...?
  pain: 210, //      3.5 s  Hiring is a full-time job.
  logo: 420, //      0.75 s MTC, on a hard cut
  turn: 465, //      1.5 s  One team. Four disciplines. The hand comes in
  team: 555, //      2.25 s it reaches the card, and on that a hard cut to the close-up: it picks the team and starts a project
  discover: 690, //  3.0 s  01, MTC speaks on a call
  define: 870, //    2.5 s  02, the last line of the plan gets its tick
  create: 1020, //   2.5 s  03, four pieces of work are ready
  phone: 1170, //    3.5 s  the post, in a real hand
  launch: 1380, //   3.0 s  04, the site on a real laptop
  clouds: 1560, //   2.5 s  Everything you need. One team.
  end: 1710, //      4.0 s  Hire less. Grow more.
  total: 1950,
};
