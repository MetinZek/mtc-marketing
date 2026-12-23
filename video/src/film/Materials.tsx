import React from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { AppIcon, EmojiName, EmojiSticker, RoleBadge, Sticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { PhotoGround } from "../design/story/photo";
import { Badge, BrandMark, CallCard, CallTile, COVER, Inbox, Interviews, JobPost, PhonePost, PlanCard, SitePage, STEPS, Tag, TILE, WorkTile } from "../design/story/ui";
import { TeamCard } from "../design/StyleA";
import { K, ROLES, TYPE } from "../design/tokens";
import { INTER } from "../theme";
import { Film } from "./Film";
import { GlassButton } from "./Glass";
import { Asking, Hook, Question } from "./Hook";
import { HandShown, Letters, Pointer, Words } from "./kit";
import { Live } from "./Launch";
import { Message } from "./Phone";
import { FILM } from "./photos";
import { Rocket, Smoke, Spot } from "./Rocket";
import { FilmTracker } from "./Tracker";

/*
 * The film taken apart: every piece on its own, at rest, on a transparent ground, for posts
 * and slides made elsewhere. They are the film's own components, so they look as they do in
 * it. scripts/materials.mjs draws them, one a frame, and scripts/materials.py cuts them out.
 */

/** Room to draw a piece in, with its shadow and its glow. What is left over gets cut off. */
export const ROOM = { w: 1900, h: 1600 };
const MID: Spot = { x: ROOM.w / 2, y: ROOM.h / 2 };
/** Long after everything has landed. */
const DONE = 9999;

/** The white edge of a sticker for up close: round, where the film's own shows small steps at its corners. */
const EDGE = 300 / 26;
const ROUND = "url(#round)";
const RING = [1, 2 / 3, 1 / 3].flatMap((k) => Array.from({ length: 28 }, (_, i) => ({ dx: EDGE * k * Math.cos((i * Math.PI) / 14), dy: EDGE * k * Math.sin((i * Math.PI) / 14) })));
const RoundEdge: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="round" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feFlood floodColor="#ffffff" />
      <feComposite in2="SourceAlpha" operator="in" result="white" />
      {RING.map((o, i) => (
        <feOffset key={i} in="white" dx={o.dx} dy={o.dy} result={`o${i}`} />
      ))}
      <feMerge>
        {RING.map((_, i) => (
          <feMergeNode key={i} in={`o${i}`} />
        ))}
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </svg>
);

/** The picture on the job post, as it lies there at the end. */
const Cover: React.FC = () => (
  <div style={{ position: "absolute", left: 14, top: 14, width: COVER.w, height: COVER.h, borderRadius: COVER.r, overflow: "hidden" }}>
    <Img src={staticFile(FILM.chairs.land.src)} style={{ position: "absolute", left: "-2%", top: -69, width: "104%" }} />
  </div>
);

/** The team card, before the hand has been there and after. */
const Team: React.FC<{ picked: boolean }> = ({ picked }) => (
  <TeamCard
    w={640}
    over={[0, 0, 0, 0]}
    checksAt={ROLES.map(() => (picked ? 0 : DONE + 1))}
    button={
      <GlassButton f={0} w={560} h={84} size={31}>
        Start a project
      </GlassButton>
    }
  />
);

/** The button of the last scene. */
const Start: React.FC<{ arrow?: boolean; children?: React.ReactNode }> = ({ arrow = false, children }) => (
  <GlassButton f={0} w={441} h={103} size={38} glow={0.25}>
    {children}
    {arrow && <ArrowRight size={38} weight="bold" />}
  </GlassButton>
);

/** On its way, `lean` degrees over to the right, with or without the smoke behind it. */
const Flying: React.FC<{ lean: number; smoke?: boolean }> = ({ lean, smoke = false }) => {
  const a = (lean * Math.PI) / 180;
  const at: Spot = smoke ? { x: MID.x + 440 * Math.sin(a), y: MID.y - 440 * Math.cos(a) } : MID;
  const f = 200;
  const wind = (t: number): Spot => ({ x: -16.3 * t * Math.sin(a), y: 16.3 * t * Math.cos(a) });
  return (
    <>
      {smoke && <Smoke f={f} from={0} size={300} at={() => at} lean={() => lean} air={wind} />}
      <Rocket f={f} x={at.x} y={at.y} lean={lean} size={300} burn={smoke ? 0.65 : 0.85} white={ROUND} />
    </>
  );
};

const headline = (lines: string[][], color: string, size: number, more?: React.CSSProperties) => (
  <Words f={DONE} at={0} lines={lines} color={color} fresh={color} style={{ ...TYPE.hero, fontSize: size, ...more }} />
);
const step = (i: number) => (
  <div>
    <div style={{ ...TYPE.hero, fontSize: 156, whiteSpace: "nowrap" }}>
      <Letters f={DONE} at={0} text={STEPS[i].title} fresh={K.ink} color={K.ink} />
    </div>
    <div style={{ marginTop: 30, fontSize: 40, fontWeight: 500, color: K.muted, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{STEPS[i].line}</div>
  </div>
);

const EMOJI: [EmojiName, string][] = [
  ["waving-hand", "dora-qe-pershendet"],
  ["eyes", "syte"],
  ["face-with-spiral-eyes", "fytyra-e-hutuar"],
  ["light-bulb", "llamba"],
  ["bullseye", "shenjestra"],
  ["artist-palette", "paleta"],
  ["star-struck", "fytyra-me-yje"],
  ["party-popper", "festa"],
  ["rocket", "raketa"],
];
const ROLE = ["designer", "developer", "social-media", "video-editor"];
const each = <V,>(list: V[], piece: (v: V, i: number) => [string, React.ReactNode]) => Object.fromEntries(list.map(piece));

/** Named the way the client looks for them: these are the names of the files. */
const PIECES: Record<string, React.ReactNode> = {
  "elementet/raketa-lart-me-flake": <Flying lean={0} />,
  "elementet/raketa-lart-me-flake-dhe-tym": <Flying lean={0} smoke />,
  "elementet/raketa-anash-me-flake": <Flying lean={45} />,
  "elementet/raketa-anash-me-flake-dhe-tym": <Flying lean={45} smoke />,
  "elementet/dora": <Pointer x={MID.x} y={MID.y} s={3.5} o={1} />,
  "elementet/dora-duke-prekur": <Pointer x={MID.x} y={MID.y} s={3.5} o={1} hold={1} />,
  "elementet/butoni-start-a-project": <Start arrow>Start a project</Start>,
  "elementet/butoni-start-a-project-pa-shigjete": <Start>Start a project</Start>,
  "elementet/butoni-pa-tekst": <Start />,
  ...each(ROLES, (r, i) => [
    `elementet/etiketa-${ROLE[i]}`,
    <Tag tone={r.tone} size={56} shine={[-10, 8, -4, 12][i]}>
      {r.label}
    </Tag>,
  ]),
  "elementet/etiketa-social-media-e-madhe": (
    <Sticker tone="green" size={46} shine={10}>
      Social media
    </Sticker>
  ),
  "elementet/etiketa-quick-question": <Asking f={DONE} v />,
  ...each(ROLES, (r, i) => [`elementet/ikona-${ROLE[i]}`, <RoleBadge tone={r.tone} size={240} />]),
  "elementet/ikona-mtc-e-rrumbullakosur": <AppIcon size={256} />,
  "elementet/ikona-your-brand": <BrandMark size={256} />,
  "elementet/njoftimi-99": <Badge n="99+" size={56} />,
  ...each(EMOJI, ([name, file]) => [`elementet/emoji-${file}-sticker`, <EmojiSticker name={name} size={300} white={ROUND} />]),

  "kartat/graphic-designer-aplikimet": <JobPost cover={<Cover />} />,
  "kartat/interviews": <Interviews />,
  "kartat/inbox": <Inbox />,
  "kartat/ekipi-mtc-i-zgjedhur": <Team picked />,
  "kartat/ekipi-mtc-para-zgjedhjes": <Team picked={false} />,
  "kartat/kickoff-call": <CallCard talk={DONE + 1} />,
  "kartat/kickoff-call-mtc-duke-folur": <CallCard age={300} talk={150} focus={1} />,
  "kartat/kickoff-call-vetem-mtc": (
    <CallTile bg="linear-gradient(140deg, #dfe7ff 0%, #ece0ff 100%)" name="MTC" talk={150} w={(TILE.row / 2) * 1.36}>
      <AppIcon size={96} />
    </CallTile>
  ),
  "kartat/project-plan": <PlanCard ticks={[0, 0, 0, 0]} />,
  ...each(["brand", "website", "social", "video"], (name, i) => [`kartat/create-${name}`, <WorkTile i={i} w={310} state="done" />]),
  "kartat/postimi-ne-telefon": (
    <div style={{ width: 390, height: 852, borderRadius: 39, overflow: "hidden" }}>
      <PhonePost />
    </div>
  ),
  "kartat/postimi-ne-telefon-me-zemer": (
    <div style={{ width: 390, height: 852, borderRadius: 39, overflow: "hidden" }}>
      <PhonePost like={22} />
    </div>
  ),
  "kartat/faqja-ne-laptop": (
    <div style={{ position: "relative", width: 800, height: 491, borderRadius: 6, overflow: "hidden" }}>
      <SitePage />
    </div>
  ),
  "kartat/njoftimi-youre-live": <Live t={DONE} />,
  "kartat/njoftimi-love-this": <Message t={DONE} />,
  ...each(STEPS, (s, i) => [`kartat/shiriti-${i + 1}-${s.title.toLowerCase()}`, <FilmTracker p={i} />]),
  ...each(STEPS, (s, i) => [`kartat/shiriti-i-ngushte-${i + 1}-${s.title.toLowerCase()}`, <FilmTracker p={i} compact />]),

  "tekstet/1-need-a-designer": <Question f={DONE} v={false} />,
  "tekstet/1-need-a-designer-9x16": <Question f={DONE} v />,
  "tekstet/2-hiring-is-a-full-time-job": headline([["Hiring", "is", "a"], ["full-time", "job."]], "#ffffff", 164, { textShadow: "0 4px 40px rgba(40,14,0,0.5)" }),
  "tekstet/3-one-team-four-disciplines": headline([["One", "team."], ["Four"], ["disciplines."]], K.ink, 122, { textAlign: "left" }),
  "tekstet/4-discover": step(0),
  "tekstet/5-define": step(1),
  "tekstet/6-create": step(2),
  "tekstet/7-everything-you-need-one-team": headline([["Everything", "you", "need."], ["One", "team."]], "#ffffff", 138, { textShadow: "0 6px 50px rgba(10,30,110,0.45)" }),
  "tekstet/8-hire-less-grow-more": (
    <div style={{ ...TYPE.hero, fontSize: 204, textAlign: "center", color: "#ffffff" }}>
      Hire less.
      <br />
      <span style={{ color: "#6ea4ff" }}>Grow more.</span>
    </div>
  ),
};
export const NAMES = Object.keys(PIECES);

/** One piece a frame, in the middle of its room. `names` tells the script which is which. */
export const Materials: React.FC<{ names: string[] }> = ({ names }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: INTER, color: K.ink }}>
    <RoundEdge />
    {PIECES[names[useCurrentFrame()]]}
  </AbsoluteFill>
);

/** The two photos with a screen in them, with the client's work on it: the phone, then the laptop. */
export const Screens: React.FC = () => {
  const { v } = useLay();
  const of = v ? "vert" : "land";
  return useCurrentFrame() === 0 ? <PhotoGround photo={FILM.phone[of]} base={390} screen={<PhonePost />} /> : <PhotoGround photo={FILM.laptop[of]} base={800} screen={<SitePage />} />;
};

/** The film's own frames without the hand in them. Frame 0 is the first scene with all of it there, which the film never holds: by then the next one has begun. */
export const Stills: React.FC = () => (
  <HandShown.Provider value={false}>
    <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden", fontFamily: INTER, color: K.ink }}>{useCurrentFrame() === 0 ? <Hook f={189} /> : <Film />}</AbsoluteFill>
  </HandShown.Provider>
);
