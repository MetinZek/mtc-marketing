/*
 * The film's clock, at 60 fps: 20 seconds at 120 beats a minute. A beat is 30 frames, a bar
 * is 120. Everything that arrives, arrives on a beat or an eighth, and scripts/bee3d_sound.py
 * reads HITS from here: the music is written onto the movement.
 */
export const T = {
  words: 0, //      A marketplace for the whole Balkans. A carton, its tape closes on 90
  package: 120, //  it turns its corner to us and is a drawing: from here to the phone all is flat
  honeycomb: 180, // the drawing is a cell among cells
  bee: 240, //      the cell comes apart: a head and two wings
  chat: 300, //     a dark one opens over them and is a speech bubble
  ideas: 360, //    Four ideas. All of them, side by side
  logo: 420, //     One logo.
  yellow: 480, //   two colours and the font: 3 + 2 + 3 eighths
  white: 525,
  dark: 555,
  app: 600, //      Then we designed the app.
  home: 720, //     the phone turns round once and is the home screen
  trade: 855, //    Built for trade. Parcels land on the eighths
  watch: 960,
  end: 1050, //     the icon on the watch opens, its logo is the last picture
  total: 1200,
};

/** What can be seen arriving, and how heavy it is: the music hits these. */
export const HITS = {
  /** The carton stands. */
  stand: 30,
  tape: 90,
  corner: 120,
  comb: 180,
  /** The cells around the first one: beside it, above, below. */
  cells: [180, 187, 195],
  bee: 240,
  /** What its parts are called, twice as fast as anything else: there is something to read. */
  parts: [244, 248, 251],
  bubble: 300,
  dots: [315, 322, 330],
  /** The four of them, dealt like cards. */
  apart: [360, 364, 368, 371],
  together: 420,
  yellow: 480,
  white: 525,
  dark: 555,
  phone: 600,
  /** The parts of the login screen land one by one. */
  login: [615, 622, 630, 637, 645, 652, 660],
  tap: 690,
  spin: 720,
  layers: [735, 742, 750, 757, 765, 772, 780],
  shut: 825,
  parcels: [855, 870, 885, 900],
  whip: 945,
  watch: 960,
  open: 1042,
  /** The logo stands. */
  mark: 1080,
  ours: 1140,
};
