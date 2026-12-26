/*
 * The film's clock, at 60 fps: 20 seconds at 120 beats a minute. A beat is 30 frames, a bar
 * is 120. Everything that arrives, arrives on a beat or an eighth, and scripts/bee3d_sound.py
 * reads HITS from here: the music is written onto the movement.
 */
export const T = {
  words: 0, //      A marketplace for the whole Balkans.
  package: 105, //  a carton, its tape closes on 120
  honeycomb: 180, // the carton seen from its corner is a cell
  bee: 240, //      the cell opens its wings
  chat: 300, //     it turns around and is a speech bubble
  ideas: 360, //    Four ideas. All of them, one behind the other
  logo: 420, //     One logo.
  yellow: 480, //   three colours, three sides of a block: 3 + 3 + 2 eighths
  white: 525,
  dark: 570,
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
  tape: 120,
  comb: 180,
  /** The wave through the honeycomb. */
  wave: [195, 202, 210, 217],
  bee: 240,
  wings: [255, 270, 285],
  flip: 300,
  dots: [315, 322, 330],
  apart: 360,
  together: 420,
  yellow: 480,
  white: 525,
  dark: 570,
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
