/* The film: which scene is on, and the type above it. */
import { TYPE } from "../balkanbee/type";
import { app } from "./app";
import { HITS, T } from "./clock";
import { colours } from "./colours";
import { ending } from "./ending";
import { ideas } from "./ideas";
import { origin } from "./origin";
import { TITLE, type } from "./page";
import type { Studio } from "./studio";
import { wrist } from "./wrist";

const LABEL = { y: 1452, s: 40 };

export const film = (studio: Studio) => {
  const scenes = [origin(studio), ideas(studio), colours(studio), app(studio), wrist(studio), ending(studio)];
  const { a, b, s } = TITLE;
  const words = [
    type(studio, { line: TYPE.market1, y: a, s, at: T.words + 14, out: 98 }),
    type(studio, { line: TYPE.market2, y: b, s, at: T.words + 32, out: 98, stop: true }),
    type(studio, { line: TYPE.package, y: LABEL.y, s: LABEL.s, at: T.package - 16, out: T.honeycomb - 16 }),
    type(studio, { line: TYPE.honeycomb, y: LABEL.y, s: LABEL.s, at: T.honeycomb, out: T.bee - 16 }),
    type(studio, { line: TYPE.bee, y: LABEL.y, s: LABEL.s, at: T.bee, out: T.chat - 16 }),
    type(studio, { line: TYPE.chat, y: LABEL.y, s: LABEL.s, at: T.chat, out: T.ideas - 16 }),
    type(studio, { line: TYPE.app1, y: a, s, at: T.app + 10, out: T.trade - 26 }),
    type(studio, { line: TYPE.app2, y: b, s, at: T.app + 26, out: T.trade - 26, stop: true }),
    type(studio, { line: TYPE.trade1, y: a, s, at: T.trade - 2, out: HITS.whip - 12 }),
    type(studio, { line: TYPE.trade2, y: b, s, at: T.trade + 12, out: HITS.whip - 12, stop: true }),
  ];
  return (f: number) => {
    studio.reach = 1100;
    studio.stage = null;
    scenes.forEach((scene) => scene(f));
    words.forEach((w) => w(f));
  };
};
