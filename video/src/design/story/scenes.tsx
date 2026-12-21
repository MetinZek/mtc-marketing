import React from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { Blob, PASTEL as C, Trail } from "../glow";
import { EmojiSticker, Hand, Lines, Logo, Place, Sticker } from "../parts";
import { TeamCard } from "../StyleA";
import { K, ROLES, TYPE } from "../tokens";
import { useLay } from "./lay";
import {
  Browser,
  CallCard,
  Ground,
  Inbox,
  Interviews,
  JobPost,
  Pill,
  PlanCard,
  SitePage,
  Spark,
  SPARK,
  SparkLine,
  STEPS,
  Tag,
  Toast,
  Tracker,
  WorkTile,
  glass,
} from "./ui";

/*
 * The hiring story, one frame per beat, in MTC's own look: white ground,
 * pastel light from the four discipline colours, heavy Inter type, stickers,
 * 3D emojis and product UI. Each beat is laid out for 16:9 and for 9:16.
 *
 *   1  0.0–3.0 s   Hook       Need a designer, a developer, ...?
 *   2  3.0–6.0 s   Problem    Hiring is a full-time job.
 *   3  6.0–9.0 s   Turn       One team. Four disciplines.
 *   4  9.0–10.8 s  01 Discover
 *   5 10.8–12.5 s  02 Define
 *   6 12.5–14.3 s  03 Create
 *   7 14.3–16.0 s  04 Launch  (the rocket)
 *   8 16.0–18.0 s  Result     Everything you need. One team.
 *   9 18.0–20.0 s  End        Hire less. Grow more. + Start a project
 */

type Both<T> = { land: T; vert: T };
const pick = <T,>(v: boolean, b: Both<T>) => (v ? b.vert : b.land);

const Emoji: React.FC<{ x: number; y: number; rot?: number; size: number; name: Parameters<typeof EmojiSticker>[0]["name"] }> = ({ x, y, rot = 0, size, name }) => (
  <Place x={x} y={y} rot={rot}>
    <EmojiSticker name={name} size={size} edge={Math.max(4, Math.round(size / 26))} />
  </Place>
);

/* ------------------------------------------------------------ 1 · hook */

const HOOK_GLOW: Both<Blob[]> = {
  land: [
    { x: 250, y: 170, r: 560, c: C.coral, o: 0.7 },
    { x: 1730, y: 320, r: 600, c: C.sky, o: 0.8 },
    { x: 560, y: 1090, r: 620, c: C.mint, o: 0.75 },
    { x: 1440, y: 1040, r: 520, c: C.peach, o: 0.75 },
    { x: 980, y: -160, r: 520, c: C.lavender, o: 0.5 },
  ],
  vert: [
    { x: 100, y: 300, r: 540, c: C.coral, o: 0.7 },
    { x: 1020, y: 640, r: 560, c: C.sky, o: 0.8 },
    { x: 160, y: 1420, r: 640, c: C.mint, o: 0.75 },
    { x: 960, y: 1640, r: 620, c: C.peach, o: 0.75 },
    { x: 540, y: -120, r: 520, c: C.lavender, o: 0.5 },
  ],
};

export const S1Hook: React.FC = () => {
  const { v, cx } = useLay();
  const ts = v ? 54 : 52;
  const T = (s: string) => <span style={{ whiteSpace: "pre" }}>{s}</span>;
  // Punctuation tucks in against the sticker before it.
  const P = (s: string) => <span style={{ whiteSpace: "pre", marginLeft: "-0.13em" }}>{s}</span>;
  const R = (i: number, rot: number, shine: number) => (
    <Tag tone={ROLES[i].tone} size={ts} rot={rot} shine={shine}>
      {ROLES[i].label}
    </Tag>
  );
  const lines: React.ReactNode[][] = v
    ? [[T("Need a "), R(0, -4, -10), P(",")], [T("a "), R(1, 3, 8), P(",")], [T("a "), R(2, -3, -4)], [T("manager and a")], [R(3, 4, 12), P("?")]]
    : [[T("Need a "), R(0, -4, -10), P(","), T(" a "), R(1, 3, 8), P(",")], [T("a "), R(2, -3, -4), T(" manager")], [T("and a "), R(3, 4, 12), P("?")]];
  const sparks: Spark[] = v
    ? [
        { x: 150, y: 470, s: 40, c: SPARK.amber },
        { x: 960, y: 520, s: 30, c: SPARK.pink },
        { x: 120, y: 1180, s: 34, c: SPARK.green },
        { x: 1000, y: 1330, s: 56 },
        { x: 90, y: 1500, s: 44 },
      ]
    : [
        { x: 330, y: 300, s: 44, c: SPARK.amber },
        { x: 1520, y: 190, s: 26, c: SPARK.pink },
        { x: 1700, y: 770, s: 38, c: SPARK.blue },
        { x: 250, y: 830, s: 30, c: SPARK.green },
        { x: 1800, y: 520, s: 54 },
        { x: 130, y: 470, s: 40 },
      ];
  return (
    <Ground blobs={pick(v, HOOK_GLOW)} sparks={sparks}>
      <Place x={cx} y={v ? 372 : 236}>
        <Pill size={v ? 28 : 24}>
          <EmojiSticker name="waving-hand" size={v ? 46 : 40} edge={0} />
          Quick question
        </Pill>
      </Place>
      <Place x={cx} y={v ? 800 : 592}>
        <div style={{ fontSize: v ? 94 : 92, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: v ? 26 : 22 }}>
          {lines.map((ln, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", whiteSpace: "pre" }}>
              {ln.map((n, j) => (
                <React.Fragment key={j}>{n}</React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </Place>
      <Emoji name="eyes" x={v ? 880 : 1612} y={v ? 1150 : 330} rot={10} size={v ? 128 : 124} />
    </Ground>
  );
};

/* --------------------------------------------------------- 2 · problem */

const PAIN_GLOW: Both<Blob[]> = {
  land: [
    { x: 960, y: 860, r: 760, c: C.coral, o: 0.6 },
    { x: 1760, y: 600, r: 520, c: C.pink, o: 0.75 },
    { x: 180, y: 660, r: 560, c: C.peach, o: 0.85 },
    { x: 1560, y: -80, r: 520, c: C.lavender, o: 0.45 },
    { x: 300, y: -60, r: 420, c: C.pink, o: 0.4 },
  ],
  vert: [
    { x: 540, y: 1100, r: 760, c: C.coral, o: 0.6 },
    { x: 1040, y: 820, r: 520, c: C.pink, o: 0.75 },
    { x: 40, y: 900, r: 520, c: C.peach, o: 0.85 },
    { x: 900, y: 180, r: 460, c: C.lavender, o: 0.45 },
    { x: 540, y: 1800, r: 640, c: C.peach, o: 0.6 },
  ],
};

export const S2Problem: React.FC = () => {
  const { v, cx } = useLay();
  return (
    <Ground
      blobs={pick(v, PAIN_GLOW)}
      sparks={v ? [{ x: 980, y: 1290, s: 46 }, { x: 110, y: 760, s: 36 }] : [{ x: 1810, y: 860, s: 48 }, { x: 120, y: 420, s: 40 }]}
    >
      <Place x={cx} y={v ? 492 : 284}>
        <Lines lines={v ? ["Hiring is a", "full-time", "job."] : ["Hiring is a", "full-time job."]} style={{ ...TYPE.hero, fontSize: v ? 158 : 168 }} />
      </Place>
      <Place x={v ? 300 : 560} y={v ? 1000 : 790} rot={v ? -8 : -7} s={v ? 0.92 : 1}>
        <Interviews />
      </Place>
      <Place x={v ? 790 : 1362} y={v ? 1012 : 790} rot={v ? 7 : 6} s={v ? 0.92 : 1}>
        <Inbox />
      </Place>
      <Place x={cx} y={v ? 1012 : 772} s={v ? 0.98 : 1}>
        <JobPost />
      </Place>
      <Emoji name="face-with-spiral-eyes" x={v ? 910 : 1652} y={v ? 780 : 530} rot={12} size={v ? 112 : 124} />
      <Emoji name="hourglass-not-done" x={v ? 150 : 262} y={v ? 1226 : 548} rot={-14} size={v ? 100 : 112} />
    </Ground>
  );
};

/* ----------------------------------------------------- 3 · the turn */

const TURN_GLOW: Both<Blob[]> = {
  land: [
    { x: 1400, y: 560, r: 760, c: C.blue, o: 0.85 },
    { x: 1760, y: 160, r: 520, c: C.lavender, o: 0.75 },
    { x: 1800, y: 1000, r: 440, c: C.pink, o: 0.55 },
    { x: 150, y: 1000, r: 520, c: C.mint, o: 0.55 },
    { x: 260, y: 90, r: 460, c: C.sky, o: 0.5 },
  ],
  vert: [
    { x: 540, y: 920, r: 720, c: C.blue, o: 0.85 },
    { x: 980, y: 380, r: 480, c: C.lavender, o: 0.7 },
    { x: 100, y: 360, r: 440, c: C.sky, o: 0.5 },
    { x: 120, y: 1500, r: 560, c: C.mint, o: 0.55 },
    { x: 1000, y: 1600, r: 520, c: C.pink, o: 0.55 },
  ],
};

export const S3Turn: React.FC = () => {
  const { v, cx, H } = useLay();
  return (
    <Ground
      blobs={pick(v, TURN_GLOW)}
      sparks={v ? [{ x: 960, y: 560, s: 40, c: SPARK.violet }, { x: 980, y: 1300, s: 50 }, { x: 110, y: 690, s: 34, c: SPARK.blue }] : [{ x: 1830, y: 420, s: 50 }, { x: 1010, y: 220, s: 36, c: SPARK.violet }, { x: 1800, y: 860, s: 30, c: SPARK.blue }]}
    >
      {v ? (
        <>
          <Place x={cx} y={326}>
            <Logo h={46} />
          </Place>
          <Place x={cx} y={452}>
            <Lines lines={["One team.", "Four disciplines."]} style={{ ...TYPE.hero, fontSize: 92 }} />
          </Place>
          <Place x={cx} y={902} s={0.88}>
            <TeamCard />
          </Place>
          <Emoji name="sparkles" x={186} y={1192} rot={-10} size={104} />
          <Hand x={712} y={1152} s={1.35} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 150, top: 0, height: H, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <Logo h={56} />
            <Lines lines={["One team.", "Four", "disciplines."]} align="left" style={{ ...TYPE.hero, fontSize: 116, marginTop: 42 }} />
            <div style={{ marginTop: 38, width: 640, fontSize: 30, fontWeight: 500, letterSpacing: "-0.018em", lineHeight: 1.38, color: K.muted }}>
              Brand, website, social and content. One team, from the first idea to launch day.
            </div>
          </div>
          <Place x={1400} y={540}>
            <TeamCard />
          </Place>
          <Place x={1652} y={172} rot={6}>
            <Sticker tone="blue" size={28} shine={10}>
              Ready when you are
            </Sticker>
          </Place>
          <Emoji name="sparkles" x={1044} y={874} rot={-10} size={118} />
          <Hand x={1592} y={828} s={1.5} />
        </>
      )}
    </Ground>
  );
};

/* ----------------------------------------------- 4–7 · how MTC works */

const StepFrame: React.FC<{ i: number; blobs: Both<Blob[]>; sparks: Both<Spark[]>; children: React.ReactNode }> = ({ i, blobs, sparks, children }) => {
  const { v, cx, H } = useLay();
  const s = STEPS[i];
  return (
    <Ground blobs={pick(v, blobs)} sparks={pick(v, sparks)}>
      <Place x={cx} y={v ? 322 : 104}>
        <Tracker active={i} compact={v} />
      </Place>
      {v ? (
        <Place x={cx} y={520}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
            <Tag tone={s.tone} size={26} rot={-3}>
              Step {s.n}
            </Tag>
            <div style={{ ...TYPE.hero, fontSize: 136, marginTop: 22 }}>{s.title}</div>
            <div style={{ fontSize: 34, fontWeight: 500, color: K.muted, letterSpacing: "-0.02em", marginTop: 18 }}>{s.line}</div>
          </div>
        </Place>
      ) : (
        <div style={{ position: "absolute", left: 150, top: 150, height: H - 210, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div>
            <Tag tone={s.tone} size={28} rot={-3}>
              Step {s.n}
            </Tag>
          </div>
          <div style={{ ...TYPE.hero, fontSize: 150, marginTop: 30 }}>{s.title}</div>
          <div style={{ fontSize: 36, fontWeight: 500, color: K.muted, letterSpacing: "-0.02em", marginTop: 26, width: 660 }}>{s.line}</div>
        </div>
      )}
      {children}
    </Ground>
  );
};

/** Where each step's visual sits. */
const VIS = { land: { x: 1345, y: 606 }, vert: { x: 540, y: 968 } };

export const S4Discover: React.FC = () => {
  const { v } = useLay();
  const p = pick(v, VIS);
  return (
    <StepFrame
      i={0}
      blobs={{
        land: [
          { x: 1345, y: 610, r: 720, c: C.peach, o: 0.95 },
          { x: 1760, y: 980, r: 460, c: C.coral, o: 0.55 },
          { x: 170, y: 1010, r: 520, c: C.sky, o: 0.45 },
          { x: 1700, y: 110, r: 420, c: C.pink, o: 0.4 },
          { x: 200, y: 80, r: 380, c: C.mint, o: 0.35 },
        ],
        vert: [
          { x: 540, y: 980, r: 700, c: C.peach, o: 0.95 },
          { x: 1000, y: 1500, r: 480, c: C.coral, o: 0.55 },
          { x: 80, y: 1600, r: 520, c: C.sky, o: 0.45 },
          { x: 960, y: 260, r: 420, c: C.pink, o: 0.4 },
          { x: 120, y: 300, r: 380, c: C.mint, o: 0.35 },
        ],
      }}
      sparks={{
        land: [
          { x: 1810, y: 450, s: 40, c: SPARK.amber },
          { x: 1000, y: 300, s: 30 },
          { x: 1780, y: 900, s: 46 },
        ],
        vert: [
          { x: 120, y: 760, s: 36, c: SPARK.amber },
          { x: 990, y: 1290, s: 48 },
        ],
      }}
    >
      <Place x={p.x} y={p.y} s={v ? 0.94 : 1.08}>
        <CallCard />
      </Place>
      <Emoji name="light-bulb" x={v ? 918 : 1728} y={v ? 838 : 318} rot={12} size={v ? 104 : 120} />
    </StepFrame>
  );
};

export const S5Define: React.FC = () => {
  const { v } = useLay();
  const p = pick(v, VIS);
  return (
    <StepFrame
      i={1}
      blobs={{
        land: [
          { x: 1345, y: 610, r: 720, c: C.mint, o: 0.95 },
          { x: 1760, y: 120, r: 460, c: C.sky, o: 0.55 },
          { x: 200, y: 1000, r: 520, c: C.peach, o: 0.5 },
          { x: 1760, y: 1040, r: 420, c: C.lavender, o: 0.5 },
        ],
        vert: [
          { x: 540, y: 980, r: 700, c: C.mint, o: 0.95 },
          { x: 980, y: 280, r: 460, c: C.sky, o: 0.55 },
          { x: 100, y: 1550, r: 520, c: C.peach, o: 0.5 },
          { x: 1000, y: 1700, r: 460, c: C.lavender, o: 0.5 },
        ],
      }}
      sparks={{
        land: [
          { x: 1820, y: 470, s: 40, c: SPARK.green },
          { x: 1790, y: 890, s: 48 },
          { x: 990, y: 320, s: 30 },
        ],
        vert: [
          { x: 120, y: 780, s: 36, c: SPARK.green },
          { x: 990, y: 1300, s: 48 },
        ],
      }}
    >
      <Place x={p.x} y={p.y} s={v ? 0.94 : 1.08}>
        <PlanCard />
      </Place>
      <Emoji name="bullseye" x={v ? 918 : 1728} y={v ? 838 : 310} rot={-8} size={v ? 104 : 116} />
      <Hand x={v ? 268 : 1060} y={v ? 1140 : 818} s={v ? 1.3 : 1.45} />
    </StepFrame>
  );
};

export const S6Create: React.FC = () => {
  const { v } = useLay();
  const p = pick(v, VIS);
  const rots = [-2, 1.5, 1.5, -1.5];
  return (
    <StepFrame
      i={2}
      blobs={{
        land: [
          { x: 1345, y: 600, r: 720, c: C.pink, o: 0.85 },
          { x: 1050, y: 930, r: 480, c: C.coral, o: 0.55 },
          { x: 1720, y: 220, r: 520, c: C.lavender, o: 0.7 },
          { x: 180, y: 1000, r: 480, c: C.peach, o: 0.5 },
        ],
        vert: [
          { x: 540, y: 960, r: 700, c: C.pink, o: 0.85 },
          { x: 200, y: 1250, r: 480, c: C.coral, o: 0.5 },
          { x: 1000, y: 500, r: 480, c: C.lavender, o: 0.7 },
          { x: 900, y: 1700, r: 520, c: C.peach, o: 0.5 },
        ],
      }}
      sparks={{
        land: [
          { x: 1830, y: 470, s: 40, c: SPARK.pink },
          { x: 1000, y: 290, s: 30, c: SPARK.violet },
          { x: 1800, y: 900, s: 48 },
        ],
        vert: [
          { x: 110, y: 760, s: 36, c: SPARK.pink },
          { x: 990, y: 1300, s: 50 },
        ],
      }}
    >
      <Place x={p.x} y={p.y} s={v ? 0.95 : 1.08}>
        <div style={{ display: "grid", gridTemplateColumns: "310px 310px", gap: 20 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ transform: `rotate(${rots[i]}deg)` }}>
              <WorkTile i={i} w={310} state={i === 3 ? "making" : "done"} />
            </div>
          ))}
        </div>
      </Place>
      <Emoji name="artist-palette" x={v ? 930 : 1730} y={v ? 734 : 300} rot={10} size={v ? 100 : 116} />
      <Hand x={v ? 724 : 1604} y={v ? 822 : 512} s={v ? 1.3 : 1.4} />
    </StepFrame>
  );
};

export const S7Launch: React.FC = () => {
  const { v } = useLay();
  // The rocket leaves the site's top edge on a 45° climb (the emoji's own axis).
  const rocket = v ? { x: 932, y: 636, s: 124 } : { x: 1796, y: 150, s: 164 };
  const nozzle = { x: rocket.x - rocket.s * 0.33, y: rocket.y + rocket.s * 0.33 };
  const run = v ? 380 : 560;
  return (
    <StepFrame
      i={3}
      blobs={{
        land: [
          { x: 1345, y: 600, r: 740, c: C.sky, o: 0.95 },
          { x: 1740, y: 170, r: 520, c: C.lavender, o: 0.75 },
          { x: 980, y: 1020, r: 520, c: C.blue, o: 0.55 },
          { x: 150, y: 1060, r: 460, c: C.pink, o: 0.5 },
        ],
        vert: [
          { x: 540, y: 980, r: 720, c: C.sky, o: 0.95 },
          { x: 980, y: 520, r: 480, c: C.lavender, o: 0.75 },
          { x: 100, y: 1450, r: 520, c: C.blue, o: 0.55 },
          { x: 980, y: 1750, r: 480, c: C.pink, o: 0.5 },
        ],
      }}
      sparks={
        {
          land: [
            { x: 1600, y: 140, s: 44 },
            { x: 1858, y: 330, s: 30, c: SPARK.amber },
            { x: 1840, y: 700, s: 36, c: SPARK.blue },
            { x: 1450, y: 250, s: 26, c: SPARK.pink },
          ],
          vert: [
            { x: 860, y: 560, s: 34 },
            { x: 1010, y: 800, s: 28, c: SPARK.amber },
            { x: 110, y: 1290, s: 44 },
          ],
        }
      }
    >
      <Trail x0={nozzle.x - run} y0={nozzle.y + run} x1={nozzle.x} y1={nozzle.y} w={v ? 34 : 44} />
      <Place x={pick(v, VIS).x} y={v ? 1000 : 640}>
        <Browser w={v ? 600 : 700} h={v ? 410 : 460}>
          <SitePage art={v ? 1.55 : 2} />
        </Browser>
      </Place>
      <Place x={v ? 362 : 1152} y={v ? 742 : 336}>
        <Toast w={390}>
          <EmojiSticker name="party-popper" size={56} edge={0} />
          <div>
            <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>You’re live!</div>
            <div style={{ fontSize: 17, fontWeight: 500, color: K.muted, marginTop: 2 }}>Your new site is out in the world.</div>
          </div>
        </Toast>
      </Place>
      <Place x={v ? 720 : 1640} y={v ? 1206 : 876}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, height: 62, padding: "0 24px 0 20px", borderRadius: 31, ...glass, fontSize: 21, fontWeight: 700, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
          <SparkLine w={56} h={28} />
          Keep improving
        </div>
      </Place>
      <Emoji name="rocket" x={rocket.x} y={rocket.y} size={rocket.s} />
    </StepFrame>
  );
};

/* ---------------------------------------------------------- 8 · result */

const RESULT_GLOW: Both<Blob[]> = {
  land: [
    { x: 280, y: 860, r: 520, c: C.coral, o: 0.65 },
    { x: 760, y: 1080, r: 500, c: C.peach, o: 0.7 },
    { x: 1180, y: 1080, r: 500, c: C.mint, o: 0.7 },
    { x: 1660, y: 860, r: 520, c: C.sky, o: 0.75 },
    { x: 960, y: 160, r: 560, c: C.lavender, o: 0.4 },
  ],
  vert: [
    { x: 80, y: 1000, r: 520, c: C.coral, o: 0.6 },
    { x: 1000, y: 900, r: 520, c: C.sky, o: 0.7 },
    { x: 200, y: 1600, r: 560, c: C.peach, o: 0.7 },
    { x: 900, y: 1650, r: 560, c: C.mint, o: 0.7 },
    { x: 540, y: 250, r: 520, c: C.lavender, o: 0.45 },
  ],
};

export const S8Result: React.FC = () => {
  const { v, cx } = useLay();
  const blue = <span style={{ color: K.blue }}>One team.</span>;
  return (
    <Ground
      blobs={pick(v, RESULT_GLOW)}
      sparks={v ? [{ x: 960, y: 610, s: 34, c: SPARK.amber }, { x: 100, y: 1290, s: 46 }, { x: 990, y: 1330, s: 34 }] : [{ x: 420, y: 400, s: 34, c: SPARK.amber }, { x: 1530, y: 420, s: 30, c: SPARK.pink }, { x: 120, y: 560, s: 44 }, { x: 1810, y: 560, s: 40 }]}
    >
      <Place x={cx} y={v ? 452 : 262}>
        <Lines lines={v ? ["Everything", "you need.", blue] : ["Everything you need.", blue]} style={{ ...TYPE.hero, fontSize: v ? 110 : 112 }} />
      </Place>
      <Place x={cx} y={v ? 935 : 724}>
        <div style={{ display: "grid", gridTemplateColumns: v ? "370px 370px" : "344px 344px 344px 344px", gap: v ? 22 : 28 }}>
          {[0, 1, 2, 3].map((i) => (
            <WorkTile key={i} i={i} w={v ? 370 : 344} state="done" />
          ))}
        </div>
      </Place>
      <Emoji name="party-popper" x={v ? 132 : 206} y={v ? 452 : 214} rot={-10} size={v ? 104 : 128} />
      <Emoji name="star-struck" x={v ? 952 : 1718} y={v ? 452 : 210} rot={12} size={v ? 108 : 136} />
    </Ground>
  );
};

/* ------------------------------------------------------------- 9 · end */

const END_GLOW: Both<Blob[]> = {
  land: [
    { x: 960, y: 1180, r: 860, c: C.blue, o: 0.8 },
    { x: 1720, y: 290, r: 540, c: C.lavender, o: 0.65 },
    { x: 220, y: 260, r: 500, c: C.pink, o: 0.6 },
    { x: 260, y: 980, r: 420, c: C.sky, o: 0.45 },
    { x: 1700, y: 980, r: 420, c: C.peach, o: 0.45 },
  ],
  vert: [
    { x: 540, y: 1500, r: 860, c: C.blue, o: 0.8 },
    { x: 1000, y: 420, r: 500, c: C.lavender, o: 0.65 },
    { x: 60, y: 300, r: 460, c: C.pink, o: 0.6 },
    { x: 120, y: 1100, r: 420, c: C.sky, o: 0.45 },
  ],
};

const Cta: React.FC<{ size: number; stack?: boolean }> = ({ size, stack = false }) => (
  <div style={{ display: "flex", flexDirection: stack ? "column" : "row", alignItems: "center", gap: stack ? 28 : 32, whiteSpace: "nowrap" }}>
    <div
      style={{
        height: Math.round(size * 2.7),
        padding: `0 ${Math.round(size * 1.25)}px 0 ${Math.round(size * 1.45)}px`,
        borderRadius: 999,
        background: K.blue,
        color: "#ffffff",
        fontSize: size,
        fontWeight: 600,
        letterSpacing: "-0.02em",
        display: "flex",
        alignItems: "center",
        gap: Math.round(size * 0.45),
        boxShadow: "0 18px 34px -16px rgba(11,69,255,0.75)",
      }}
    >
      Start a project
      <ArrowRight size={size} weight="bold" />
    </div>
    <div style={{ fontSize: size, fontWeight: 500, color: K.muted, letterSpacing: "-0.015em" }}>mtcmarketing.co</div>
  </div>
);

export const S9End: React.FC = () => {
  const { v, cx } = useLay();
  const blue = <span style={{ color: K.blue }}>Grow more.</span>;
  return (
    <Ground
      blobs={pick(v, END_GLOW)}
      sparks={v ? [{ x: 940, y: 300, s: 40, c: SPARK.violet }, { x: 120, y: 860, s: 36 }, { x: 980, y: 1320, s: 50 }] : [{ x: 1300, y: 150, s: 36, c: SPARK.violet }, { x: 1790, y: 620, s: 50 }, { x: 160, y: 560, s: 40 }, { x: 640, y: 960, s: 30, c: SPARK.blue }]}
    >
      <Place x={cx} y={v ? 470 : 382}>
        <Lines lines={["Hire less.", blue]} style={{ ...TYPE.hero, fontSize: v ? 136 : 200 }} />
      </Place>
      <Place x={v ? 222 : 432} y={v ? 302 : 192} rot={-10}>
        <Sticker tone="red" size={v ? 30 : 34} shine={-10}>
          Say hi!
        </Sticker>
      </Place>
      <Emoji name="waving-hand" x={v ? 880 : 1590} y={v ? 1124 : 250} rot={14} size={v ? 140 : 156} />
      <Place x={cx} y={v ? 744 : 716}>
        <Logo h={v ? 66 : 84} />
      </Place>
      <Place x={cx} y={v ? 934 : 862}>
        <Cta size={v ? 32 : 30} stack={v} />
      </Place>
    </Ground>
  );
};

export const SCENES: React.FC[] = [S1Hook, S2Problem, S3Turn, S4Discover, S5Define, S6Create, S7Launch, S8Result, S9End];
