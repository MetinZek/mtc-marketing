import React from "react";
import {
  Briefcase,
  CalendarBlank,
  ChatCircle,
  Check,

  EnvelopeSimple,
  Heart,
  LockSimple,
  Microphone,
  PaperPlaneTilt,
  PhoneDisconnect,
  Play,
  User,
  VideoCamera,
} from "@phosphor-icons/react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { cl, ease, EZ, lerp, sp } from "../../hire/kit";
import { INTER, PLAYFAIR } from "../../theme";
import { Blob, GlowField, Sparkle } from "../glow";
import { AppIcon } from "../parts";
import { K, Tone, TONES } from "../tokens";

/* ------------------------------------------------------------------ ground */

export const SHADOW = {
  card: "0 1px 2px rgba(16,24,40,0.05), 0 4px 14px rgba(16,24,40,0.05), 0 36px 72px -30px rgba(16,24,40,0.3)",
  soft: "0 1px 2px rgba(16,24,40,0.05), 0 16px 36px -18px rgba(16,24,40,0.28)",
};

/** Frosted white, for pills and toasts that sit on the glows. */
export const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.93)",
  boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.95), 0 1px 2px rgba(16,24,40,0.05), 0 18px 40px -20px rgba(16,24,40,0.3)",
};

export type Spark = { x: number; y: number; s: number; c?: string; r?: number };

export const SPARK = { amber: "#ffb21e", pink: "#ff7eb6", blue: "#5b8cff", violet: "#9a7bff", green: "#2fcf8e", coral: "#ff7a5c" };

/** White ground with the scene's pastel glows; sparkles sit on top. */
export const Ground: React.FC<{ blobs: Blob[]; sparks?: Spark[]; children: React.ReactNode }> = ({ blobs, sparks = [], children }) => (
  <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden", fontFamily: INTER, color: K.ink }}>
    <GlowField blobs={blobs} />
    {children}
    {sparks.map((s, i) => (
      <Sparkle key={i} x={s.x} y={s.y} size={s.s} color={s.c ?? "#ffffff"} rot={s.r ?? 0} />
    ))}
  </AbsoluteFill>
);

/*
 * Every piece takes `age`: frames since it came on screen. The film passes it to
 * build the piece up; left out, the piece is finished (as in the storyboard).
 */
const DONE = 9999;
/** Springs in from slightly below; for rows, chips and small parts. */
const rise = (age: number, at: number, dy = 18): React.CSSProperties => ({
  opacity: ease(age, at, at + 9, EZ.out),
  transform: `translateY(${(1 - sp(age, at, 13, 170, 0.8)) * dy}px)`,
  willChange: age < DONE ? "transform" : undefined,
});
/** Pops up from its centre with a small bounce. */
const pop = (age: number, at: number, from = 0.3): React.CSSProperties => ({
  opacity: ease(age, at, at + 5, EZ.out),
  transform: `scale(${lerp(from, 1, age < at ? 0 : sp(age, at, 10, 190, 0.7))})`,
  willChange: age < DONE ? "transform" : undefined,
});

/* ---------------------------------------------------------------- pieces */

/** A compact sticker that can sit inside a line of type. */
export const Tag: React.FC<{ tone: Tone; size: number; rot?: number; shine?: number; children: React.ReactNode }> = ({
  tone,
  size,
  rot = 0,
  shine = 0,
  children,
}) => (
  <span style={{ display: "inline-flex", transform: `rotate(${rot}deg)` }}>
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: Math.round(size * 0.3),
        padding: `${Math.round(size * 0.16)}px ${Math.round(size * 0.56)}px ${Math.round(size * 0.2)}px`,
        borderRadius: 999,
        border: `${Math.max(4, Math.round(size * 0.12))}px solid #ffffff`,
        backgroundImage: `linear-gradient(100deg, transparent 42%, rgba(255,255,255,0.45) 49%, rgba(255,255,255,0.1) 53%, transparent 58%), ${TONES[tone].base}`,
        backgroundSize: "300% 100%, 100% 100%",
        backgroundPosition: `${50 - shine}% 0, 0 0`,
        backgroundRepeat: "no-repeat",
        backgroundClip: "padding-box",
        color: TONES[tone].fg,
        fontFamily: INTER,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.15,
        letterSpacing: "-0.025em",
        whiteSpace: "nowrap",
        boxShadow: `0 ${Math.round(size * 0.5)}px ${Math.round(size)}px -${Math.round(size * 0.45)}px rgba(0,0,0,0.38)`,
      }}
    >
      {children}
    </span>
  </span>
);

/** Label pill on frosted white. */
export const Pill: React.FC<{ size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size = 24, children, style }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: Math.round(size * 0.5),
      height: Math.round(size * 2.4),
      padding: `0 ${Math.round(size * 1.05)}px 0 ${Math.round(size * 0.55)}px`,
      borderRadius: 999,
      ...glass,
      fontSize: size,
      fontWeight: 600,
      letterSpacing: "-0.015em",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Card: React.FC<{ w: number; h?: number; r?: number; pad?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  w,
  h,
  r = 32,
  pad = 26,
  children,
  style,
}) => (
  <div style={{ width: w, height: h, borderRadius: r, background: "#ffffff", boxShadow: SHADOW.card, padding: pad, boxSizing: "border-box", position: "relative", ...style }}>
    {children}
  </div>
);

export const CheckDot: React.FC<{ size: number; color?: string }> = ({ size, color = K.green }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: color,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
    }}
  >
    <Check size={Math.round(size * 0.56)} weight="bold" color="#ffffff" />
  </div>
);

type IconT = React.ComponentType<{ size?: number; weight?: "bold" | "fill" | "regular" | "duotone"; color?: string }>;

export const IconTile: React.FC<{ icon: IconT; bg: string; fg: string; size: number; r?: number }> = ({ icon: Ic, bg, fg, size, r }) => (
  <div style={{ width: size, height: size, borderRadius: r ?? size * 0.3, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <Ic size={Math.round(size * 0.5)} weight="bold" color={fg} />
  </div>
);

export const Avatar: React.FC<{ t: string; bg: string; fg?: string; size: number; ring?: string }> = ({ t, bg, fg = K.ink, size, ring = "#ffffff" }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: bg,
      color: fg,
      border: `${Math.max(2, Math.round(size * 0.07))}px solid ${ring}`,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: size * 0.36,
      fontWeight: 700,
      letterSpacing: "-0.02em",
      flexShrink: 0,
    }}
  >
    {t}
  </div>
);

/** Red notification count. */
export const Badge: React.FC<{ n: string; size?: number }> = ({ n, size = 28 }) => (
  <div
    style={{
      minWidth: size * 2.1,
      height: size * 2.1,
      padding: `0 ${size * 0.45}px`,
      borderRadius: size * 1.05,
      background: "linear-gradient(180deg, #ff6b57 0%, #ff3b30 100%)",
      color: "#ffffff",
      border: `${Math.round(size * 0.16)}px solid #ffffff`,
      boxSizing: "border-box",
      fontSize: size,
      fontWeight: 800,
      letterSpacing: "-0.02em",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 12px 26px -10px rgba(255,59,48,0.7)",
    }}
  >
    {n}
  </div>
);

/** Small flat status label. */
export const Status: React.FC<{ fg: string; bg: string; size?: number; children: React.ReactNode }> = ({ fg, bg, size = 17, children }) => (
  <div style={{ height: size * 1.9, padding: `0 ${size * 0.75}px`, borderRadius: size, background: bg, color: fg, fontSize: size, fontWeight: 600, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/* ----------------------------------------------------------------- steps */

export const STEPS: { n: string; title: string; tone: Tone; line: string }[] = [
  { n: "01", title: "Discover", tone: "amber", line: "We get to know your business." },
  { n: "02", title: "Define", tone: "green", line: "We set the plan and direction." },
  { n: "03", title: "Create", tone: "red", line: "Brand, website, social, video." },
  { n: "04", title: "Launch", tone: "blue", line: "We go live and keep improving." },
];

/** MTC's four stages as a progress pill: done, current, still to come. */
export const Tracker: React.FC<{ active: number; compact?: boolean }> = ({ active, compact = false }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6, padding: 8, borderRadius: 999, ...glass }}>
    {STEPS.map((s, i) => {
      const done = i < active;
      const on = i === active;
      const label = !compact || on;
      return (
        <React.Fragment key={s.n}>
          {i > 0 && <div style={{ width: compact ? 14 : 22, height: 3, borderRadius: 2, background: i <= active ? K.ink : K.lineStrong, opacity: i <= active ? 0.85 : 1 }} />}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              height: 58,
              padding: label ? "0 24px 0 9px" : "0 9px",
              borderRadius: 999,
              backgroundImage: on ? TONES[s.tone].base : "none",
              color: on ? TONES[s.tone].fg : done ? K.ink : K.faint,
              boxShadow: on ? "0 10px 22px -10px rgba(0,0,0,0.35)" : "none",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: on ? "rgba(255,255,255,0.3)" : done ? TONES[s.tone].solid : K.mistDeep,
                color: done ? "#ffffff" : on ? TONES[s.tone].fg : K.faint,
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              {done ? <Check size={21} weight="bold" /> : s.n}
            </div>
            {label && <div style={{ fontSize: 23, fontWeight: 700, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{s.title}</div>}
          </div>
        </React.Fragment>
      );
    })}
  </div>
);

/* --------------------------------------------------- the pain: UI cards */

const PEOPLE = [
  { t: "EC", bg: "#ffd9cf" },
  { t: "JM", bg: "#d6e4ff" },
  { t: "SR", bg: "#d4f5e6" },
  { t: "DB", bg: "#ffeec2" },
  { t: "AK", bg: "#e8dcff" },
];

/** The picture at the top of a job post: its size, its corner, and how far its centre sits above the card's (at any height). */
export const COVER = { w: 472, h: 200, r: 24, dy: -137 };

/** With a `cover` the post swaps its progress bar for a picture, `coverH` tall. */
export const JobPost: React.FC<{ age?: number; cover?: React.ReactNode; coverH?: number }> = ({ age = DONE, cover, coverH = COVER.h }) => {
  const n = Math.round(lerp(cover ? 102 : 12, 214, ease(age, 4, 54, EZ.out)));
  return (
    <Card w={500} pad={30} r={36} style={cover ? { height: 302 + coverH, paddingTop: 38 + coverH } : undefined}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <IconTile icon={Briefcase} bg="#ffe9e4" fg={K.red} size={60} />
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, color: K.muted }}>Job post · Full-time</div>
          <div style={{ fontSize: 29, fontWeight: 700, letterSpacing: "-0.025em", marginTop: 2 }}>Graphic designer</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 28 }}>
        <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 0.86, minWidth: 142 }}>{n}</div>
        <div style={{ fontSize: 25, fontWeight: 500, color: K.muted, letterSpacing: "-0.015em" }}>applicants</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", marginTop: 24 }}>
        {PEOPLE.map((p, i) => (
          <div key={p.t} style={{ marginLeft: i ? -12 : 0, ...pop(age, 8 + i * 5) }}>
            <Avatar t={p.t} bg={p.bg} size={46} />
          </div>
        ))}
        <div style={{ marginLeft: 14, fontSize: 20, fontWeight: 600, color: K.muted, opacity: ease(age, 34, 44, EZ.out) }}>+{Math.max(0, n - 5)} more</div>
      </div>
      {!cover && (
        <div style={{ marginTop: 26 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 600, color: K.muted }}>
            <span>Reviewed</span>
            <span>12 of {n}</span>
          </div>
          <div style={{ height: 10, borderRadius: 5, background: K.mist, marginTop: 10, overflow: "hidden" }}>
            <div style={{ width: `${(12 / n) * 100}%`, height: "100%", background: K.red, borderRadius: 5 }} />
          </div>
        </div>
      )}
      {cover}
      <div style={{ position: "absolute", right: -24, top: -24, ...pop(age, 56, 0) }}>
        <Badge n="99+" />
      </div>
    </Card>
  );
};

const SLOTS = [
  { d: "Mon", t: "9:00", role: "Designer", tone: "red" as Tone, tag: null },
  { d: "Tue", t: "11:30", role: "Developer", tone: "blue" as Tone, tag: null },
  { d: "Wed", t: "2:00", role: "Social media", tone: "green" as Tone, tag: "Moved" },
  { d: "Thu", t: "4:30", role: "Video editor", tone: "amber" as Tone, tag: null },
];

export const Interviews: React.FC<{ age?: number }> = ({ age = DONE }) => (
  <Card w={430} pad={26} r={32}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
      <IconTile icon={CalendarBlank} bg="#fff1d6" fg="#c77a00" size={48} />
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Interviews</div>
      <div style={{ flex: 1 }} />
      <div style={{ fontSize: 17, fontWeight: 600, color: K.muted }}>This week</div>
    </div>
    {SLOTS.map((s, i) => (
      <div key={s.d} style={{ display: "flex", alignItems: "center", gap: 14, height: 62, borderTop: `1px solid ${K.line}`, ...rise(age, 6 + i * 4) }}>
        <div style={{ width: 62 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: K.faint }}>{s.d}</div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>{s.t}</div>
        </div>
        <div style={{ width: 4, height: 34, borderRadius: 2, background: TONES[s.tone].solid }} />
        <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.015em" }}>{s.role}</div>
        <div style={{ flex: 1 }} />
        {s.tag && (
          <Status fg="#c2410c" bg="#ffedd5" size={15}>
            {s.tag}
          </Status>
        )}
      </div>
    ))}
  </Card>
);

const MAILS = [
  { a: "EC", bg: "#ffd9cf", who: "Emily", sub: "Re: Offer letter", tag: "Declined", fg: "#d92d20", tbg: "#fee4e2" },
  { a: "JM", bg: "#d6e4ff", who: "Jason", sub: "Re: Interview", tag: "No reply", fg: K.muted, tbg: K.mist },
  { a: "SR", bg: "#d4f5e6", who: "Sofia", sub: "Re: Salary", tag: "Counter-offer", fg: "#b54708", tbg: "#fef0c7" },
];

export const Inbox: React.FC<{ age?: number }> = ({ age = DONE }) => (
  <Card w={430} pad={26} r={32}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
      <IconTile icon={EnvelopeSimple} bg="#e3ebff" fg={K.hueBlue} size={48} />
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Inbox</div>
      <div style={{ flex: 1 }} />
      <div style={{ fontSize: 17, fontWeight: 600, color: K.muted }}>3 new</div>
    </div>
    {MAILS.map((m, i) => (
      <div key={m.a} style={{ display: "flex", alignItems: "center", gap: 14, height: 70, borderTop: `1px solid ${K.line}`, ...rise(age, 6 + i * 5) }}>
        <Avatar t={m.a} bg={m.bg} size={42} ring={m.bg} />
        <div>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.015em" }}>{m.who}</div>
          <div style={{ fontSize: 16, fontWeight: 500, color: K.muted }}>{m.sub}</div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={pop(age, 14 + i * 6)}>
          <Status fg={m.fg} bg={m.tbg} size={15}>
            {m.tag}
          </Status>
        </div>
      </div>
    ))}
  </Card>
);

/* ------------------------------------------------------ 01 · the call */

/** The two tiles of the call share one row. */
export const TILE = { row: 582, h: 196, r: 24 };

/** How loud somebody talking is, 0–1, `t` frames after they start: syllables, words, a breath now and then. */
export const speech = (t: number) => {
  if (t < 0) return 0;
  const syllable = 0.5 + 0.5 * Math.sin(t * 0.5 + 1.1 * Math.sin(t * 0.13));
  const word = 0.62 + 0.38 * Math.sin(t * 0.17 + 0.9);
  const breath = 1 - 0.8 * Math.pow(Math.max(0, Math.sin(t * 0.063 + 3.6)), 8);
  return cl((0.25 + 0.75 * syllable) * word * breath * cl(t / 8));
};

/** The outline of a rounded box, walked at an even pace: points, each with its way out. */
const outline = (w: number, h: number, r: number, n: number) => {
  const side = [w - 2 * r, h - 2 * r, w - 2 * r, h - 2 * r];
  const start = [[r, 0], [w, r], [w - r, h], [0, h - r]];
  const corner = [[w - r, r], [w - r, h - r], [r, h - r], [r, r]];
  const turn = (Math.PI / 2) * r;
  const long = 2 * (w + h) - 8 * r + 4 * turn;
  return Array.from({ length: n }, (_, i) => {
    let d = (i / n) * long;
    let k = 0;
    while (k < 3 && d >= side[k] + turn) d -= side[k++] + turn;
    const way = (k * Math.PI) / 2;
    if (d < side[k]) return { x: start[k][0] + Math.cos(way) * d, y: start[k][1] + Math.sin(way) * d, nx: Math.sin(way), ny: -Math.cos(way) };
    const a = way - Math.PI / 2 + Math.min(1, (d - side[k]) / turn) * (Math.PI / 2);
    return { x: corner[k][0] + Math.cos(a) * r, y: corner[k][1] + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) };
  });
};

/** The waves a voice sends round an outline: how many fit round it, how fast they run, how high they stand. */
const WAVES = [
  { n: 15, run: -0.012, high: 1.15, color: "#8f8dff", o: 0.5 },
  { n: 22, run: 0.017, high: 0.9, color: "#6cc8ff", o: 0.6 },
  { n: 18, run: 0.011, high: 0.8, color: "#2f97ff", o: 0.75 },
];

/**
 * A voice you can see: small waves of light that stand on the outline of the speaker's
 * tile and run along it, higher and brighter the louder it gets. The outline stays
 * clean. `under` is the part that lies behind the tile, the rest goes on top.
 */
const VoiceStroke: React.FC<{ t: number; w: number; h: number; r: number; under?: boolean }> = ({ t, w, h, r, under = false }) => {
  const on = EZ.out(cl(t / 22));
  const loud = [-6, -3, 0, 3, 6].reduce((k, d) => k + speech(t + d) / 5, 0);
  const layer = (blur: number, o: number, children: React.ReactNode) => (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: on * o, filter: blur ? `blur(${blur}px)` : undefined }} fill="none">
      {children}
    </svg>
  );
  if (!under) return layer(0, 1, <rect width={w} height={h} rx={r} stroke="#1f86ff" strokeWidth={3} />);
  const N = 320;
  const rim = outline(w, h, r, N);
  const paths = WAVES.map((l, j) => {
    const p = rim.map((q, i) => {
      const u = i / N;
      // The voice travels round in three swells, with calmer stretches between them.
      const swell = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * (3 * u - 0.0085 * t + j * 0.11)), 1.3);
      const d = on * (1.5 + l.high * swell * (3 + 13 * loud) * (0.5 + 0.5 * Math.sin(2 * Math.PI * (l.n * u - l.run * t))));
      return [q.x + q.nx * d, q.y + q.ny * d];
    });
    // Through the middles of the steps, so the line has no corners.
    const mid = p.map((q, i) => [(q[0] + p[(i + 1) % N][0]) / 2, (q[1] + p[(i + 1) % N][1]) / 2]);
    return `M${mid[N - 1].map((v) => v.toFixed(2)).join(" ")}${p.map((q, i) => `Q${q[0].toFixed(2)} ${q[1].toFixed(2)} ${mid[i][0].toFixed(2)} ${mid[i][1].toFixed(2)}`).join("")}Z`;
  });
  return (
    <>
      {layer(13, 0.5 + 0.5 * loud, <rect width={w} height={h} rx={r} stroke="#4aa6ff" strokeWidth={20} />)}
      {layer(5, 0.5 + 0.5 * loud, paths.map((d, j) => <path key={j} d={d} fill={WAVES[j].color} opacity={0.6} />))}
      {layer(0.6, 1, paths.map((d, j) => <path key={j} d={d} fill={WAVES[j].color} opacity={WAVES[j].o} />))}
    </>
  );
};

/** Five small bars that move with the voice. */
const VoiceBars: React.FC<{ t: number }> = ({ t }) => (
  <span style={{ display: "flex", alignItems: "center", gap: 2.5, height: 16 }}>
    {[0.55, 0.9, 1, 0.8, 0.5].map((k, i) => (
      <span key={i} style={{ width: 3, height: 4 + 12 * k * speech(t - i * 2.5), borderRadius: 1.5, background: "#1f7bff" }} />
    ))}
  </span>
);

/** `talk`: frames since this one started to speak. `w`: how wide the tile is right now. */
export const CallTile: React.FC<{ bg: string; name: string; speaking?: boolean; talk?: number; w: number; children: React.ReactNode }> = ({ bg, name, speaking = false, talk, w, children }) => (
  <div style={{ position: "relative", width: w, height: TILE.h, flexShrink: 0 }}>
    {talk !== undefined && talk > 0 && <VoiceStroke under t={talk} w={w} h={TILE.h} r={TILE.r} />}
    <div
      style={{
        height: "100%",
        borderRadius: TILE.r,
        background: bg,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: speaking ? `inset 0 0 0 4px ${K.green}` : talk !== undefined && talk > 0 ? `inset 0 0 34px rgba(61,157,255,${(0.42 * cl(talk / 22)).toFixed(3)})` : "none",
      }}
    >
      {children}
      <div
        style={{
          position: "absolute",
          left: 12,
          bottom: 12,
          height: 32,
          padding: "0 12px",
          borderRadius: 16,
          background: "rgba(255,255,255,0.85)",
          fontSize: 16,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          gap: 7,
        }}
      >
        {speaking && <span style={{ width: 8, height: 8, borderRadius: 4, background: K.green }} />}
        {talk !== undefined && talk >= 0 && <VoiceBars t={talk} />}
        {name}
      </div>
    </div>
    {talk !== undefined && talk > 0 && <VoiceStroke t={talk} w={w} h={TILE.h} r={TILE.r} />}
  </div>
);

const RoundBtn: React.FC<{ icon: IconT; red?: boolean }> = ({ icon: Ic, red = false }) => (
  <div style={{ width: 58, height: 58, borderRadius: 29, background: red ? "#ff3b30" : K.mist, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Ic size={27} weight="bold" color={red ? "#ffffff" : K.ink} />
  </div>
);

const NoteChip: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ height: 46, padding: "0 16px 0 9px", borderRadius: 23, background: K.mist, display: "flex", alignItems: "center", gap: 9, fontSize: 18, fontWeight: 600, whiteSpace: "nowrap" }}>
    <CheckDot size={28} color="#f5a300" />
    {t}
  </div>
);

/**
 * `notes`: when each note lands. `talk`: when MTC starts to speak: the outline of its
 * tile comes alive, and the tile takes more room (`focus`, 0–1), as the speaker's does
 * in a real call. The logo in it stays still. `hush` (0–1): everything else steps back.
 */
export const CallCard: React.FC<{ age?: number; notes?: number[]; talk?: number; focus?: number; hush?: number }> = ({ age = DONE, notes = [20, 28, 36], talk, focus = 0, hush = 0 }) => {
  const back: React.CSSProperties = hush > 0 ? { opacity: 1 - 0.62 * hush, filter: `blur(${(2.6 * hush).toFixed(2)}px)` } : {};
  return (
    <Card w={640} pad={22} r={38}>
      <div style={{ display: "flex", alignItems: "center", height: 40, padding: "0 6px", ...back }}>
        <div style={{ fontSize: 23, fontWeight: 700, letterSpacing: "-0.02em" }}>Kickoff call</div>
        <div style={{ flex: 1 }} />
        <Status fg="#067647" bg="#dcfae6" size={16}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: K.green, marginRight: 8 }} />
          Live · 12:{48 - Math.max(0, 2 - Math.floor(age / 30))}
        </Status>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
        <div style={back}>
          <CallTile bg="linear-gradient(140deg, #fff0d4 0%, #ffdcc8 100%)" name="You" w={(TILE.row / 2) * (1 - 0.36 * focus)}>
            <div style={{ width: 96, height: 96, borderRadius: 48, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: SHADOW.soft, ...pop(age, 6) }}>
              <User size={48} weight="fill" color="#f0a14e" />
            </div>
          </CallTile>
        </div>
        <CallTile bg="linear-gradient(140deg, #dfe7ff 0%, #ece0ff 100%)" name="MTC" speaking={talk === undefined} talk={talk === undefined ? undefined : age - talk} w={(TILE.row / 2) * (1 + 0.36 * focus)}>
          <div style={{ borderRadius: 26, boxShadow: SHADOW.soft, ...pop(age, 11) }}>
            <AppIcon size={96} />
          </div>
        </CallTile>
      </div>
      <div style={back}>
        <div style={{ marginTop: 18, padding: "0 6px", fontSize: 15, fontWeight: 700, color: K.faint, textTransform: "uppercase", letterSpacing: "0.06em" }}>Notes</div>
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          {["Your business", "Your goals", "Your audience"].map((t, i) => (
            <div key={t} style={pop(age, notes[i], 0.5)}>
              <NoteChip t={t} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 20 }}>
          <RoundBtn icon={Microphone} />
          <RoundBtn icon={VideoCamera} />
          <RoundBtn icon={PhoneDisconnect} red />
        </div>
      </div>
    </Card>
  );
};

/* ------------------------------------------------------ 02 · the plan */

const PLAN = [
  { t: "Goals & audience", done: true },
  { t: "Brand direction", done: true },
  { t: "Website map", done: true },
  { t: "Content plan", done: false },
];

/** `ticks`: when each line gets done; the plan is approved right after the last. Left out, the last one is still open. */
export const PlanCard: React.FC<{ age?: number; ticks?: number[] }> = ({ age = DONE, ticks }) => (
  <Card w={640} pad={26} r={38}>
    <div style={{ display: "flex", alignItems: "center", height: 44 }}>
      <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: "-0.02em" }}>Project plan</div>
      <div style={{ flex: 1 }} />
      <div style={ticks && pop(age, ticks[ticks.length - 1] + 10, 0)}>
        <Status fg="#067647" bg="#dcfae6" size={16}>
          <Check size={16} weight="bold" style={{ marginRight: 6 }} />
          Approved
        </Status>
      </div>
    </div>
    <div style={{ marginTop: 18, fontSize: 15, fontWeight: 700, color: K.faint, textTransform: "uppercase", letterSpacing: "0.06em" }}>Brand direction</div>
    <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
      {BRAND.map((c, i) => (
        <div key={c} style={{ flex: 1, height: 92, borderRadius: 20, background: c, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.05)", ...pop(age, 4 + i * 4, 0.4) }} />
      ))}
      <div
        style={{
          flex: 1,
          height: 92,
          borderRadius: 20,
          background: K.mist,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: PLAYFAIR,
          fontWeight: 700,
          fontSize: 46,
          letterSpacing: "-0.02em",
          ...pop(age, 20, 0.4),
        }}
      >
        Aa
      </div>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 20 }}>
      {PLAN.map((p, i) => {
        const at = ticks ? ticks[i] : p.done ? 12 + i * 7 : DONE + 1;
        const done = age >= at;
        const c = done ? sp(age, at, 10, 190, 0.7) : 0;
        return (
          <div
            key={p.t}
            style={{ display: "flex", alignItems: "center", gap: 14, height: 56, padding: "0 16px", borderRadius: 18, background: done ? "#f3fbf7" : K.mist, ...rise(age, 6 + i * 4) }}
          >
            <div style={{ width: 30, height: 30, borderRadius: 15, boxShadow: `inset 0 0 0 2.5px ${K.lineStrong}`, background: "#ffffff", position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, transform: `scale(${c})` }}>
                <CheckDot size={30} />
              </div>
            </div>
            <div style={{ fontSize: 21, fontWeight: 600, letterSpacing: "-0.015em" }}>{p.t}</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontSize: 17, fontWeight: 600, color: done ? "#067647" : K.faint }}>{done ? "Done" : "Next"}</div>
          </div>
        );
      })}
    </div>
  </Card>
);

/* --------------------------------------------- the work: four minis */

/** Draw at a base size and scale, so minis stay sharp at any size. */
export const Scaled: React.FC<{ s: number; w: number; h: number; children: React.ReactNode }> = ({ s, w, h, children }) => (
  <div style={{ width: w * s, height: h * s, position: "relative", flexShrink: 0 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
  </div>
);

/** The client in the film: one photo, one palette, everywhere their work shows. */
const BRAND = ["#141210", "#ff6a13", "#ffb27a", "#efe7df"];
const NIGHT = "#0f0c0b";

/** The brand photo, `w` wide, with its left / top corner at (x, y). */
const Poppy: React.FC<{ w: number; x: number; y: number; style?: React.CSSProperties }> = ({ w, x, y, style }) => (
  <Img src={staticFile("story/poppy.jpg")} style={{ position: "absolute", left: x, top: y, width: w, height: (w * 941) / 1672, maxWidth: "none", display: "block", ...style }} />
);

export const BrandMark: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.3,
      background: "linear-gradient(140deg, #ff9a3d 0%, #ff5a00 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#ffffff",
      fontWeight: 900,
      fontSize: size * 0.58,
      letterSpacing: "-0.04em",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)",
    }}
  >
    Y
  </div>
);

/** The size every mini is drawn at. */
export const MINI = { w: 300, h: 180, r: 18 };
const MW = MINI.w;
const MH = MINI.h;

export const MiniBrand: React.FC = () => (
  <div style={{ width: MW, height: MH, borderRadius: 18, background: "linear-gradient(140deg, #fff3ea 0%, #ffdcc4 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <BrandMark size={58} />
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.04em" }}>Your Brand</div>
    </div>
    <div style={{ display: "flex", gap: 8 }}>
      {BRAND.map((c) => (
        <div key={c} style={{ width: 22, height: 22, borderRadius: 11, background: c, border: "2px solid #fff" }} />
      ))}
    </div>
  </div>
);

const Dots: React.FC = () => (
  <div style={{ display: "flex", gap: 5 }}>
    {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
      <div key={c} style={{ width: 8, height: 8, borderRadius: 4, background: c }} />
    ))}
  </div>
);

const Bar: React.FC<{ w: number | string; h?: number; c?: string }> = ({ w, h = 7, c = K.mistDeep }) => <div style={{ width: w, height: h, borderRadius: h / 2, background: c }} />;

export const MiniSite: React.FC = () => (
  <div style={{ width: MW, height: MH, borderRadius: 18, background: NIGHT, boxShadow: `0 0 0 1.5px ${K.line}`, overflow: "hidden" }}>
    <div style={{ height: 24, background: K.mist, display: "flex", alignItems: "center", gap: 10, padding: "0 12px" }}>
      <Dots />
      <div style={{ flex: 1, height: 12, borderRadius: 6, background: "#ffffff" }} />
    </div>
    <Scaled s={MW / 800} w={800} h={416}>
      <SitePage />
    </Scaled>
  </div>
);

export const MiniPost: React.FC = () => (
  <div style={{ width: MW, height: MH, borderRadius: 18, background: "#ffffff", boxShadow: `inset 0 0 0 1.5px ${K.line}`, display: "flex", gap: 14, padding: 12, boxSizing: "border-box" }}>
    <div style={{ width: 156, height: 156, borderRadius: 14, background: NIGHT, position: "relative", overflow: "hidden", flexShrink: 0 }}>
      <Poppy w={290} x={-127} y={-7} />
    </div>
    <div style={{ flex: 1, display: "flex", flexDirection: "column", paddingTop: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <BrandMark size={24} />
        <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.02em" }}>yourbrand</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 14 }}>
        <Bar w="100%" />
        <Bar w="80%" />
        <Bar w="56%" />
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", gap: 12, paddingBottom: 4 }}>
        <Heart size={22} weight="fill" color="#ff4f6d" />
        <ChatCircle size={22} weight="bold" color={K.ink} />
        <PaperPlaneTilt size={22} weight="bold" color={K.ink} />
      </div>
    </div>
  </div>
);

export const MiniVideo: React.FC<{ progress?: number }> = ({ progress = 0.62 }) => (
  <div style={{ width: MW, height: MH, borderRadius: 18, background: NIGHT, position: "relative", overflow: "hidden" }}>
    <Poppy w={640} x={-290} y={-34} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,12,11,0) 55%, rgba(15,12,11,0.7) 100%)" }} />
    <div
      style={{
        position: "absolute",
        left: MW / 2 - 30,
        top: MH / 2 - 38,
        width: 60,
        height: 60,
        borderRadius: 30,
        background: "rgba(255,255,255,0.95)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 8px 18px -8px rgba(0,0,0,0.35)",
      }}
    >
      <Play size={26} weight="fill" color={K.ink} style={{ marginLeft: 3 }} />
    </div>
    <div style={{ position: "absolute", left: 14, right: 14, bottom: 14, display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.5)", overflow: "hidden" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: "#ffffff" }} />
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#ffffff" }}>0:15</div>
    </div>
  </div>
);

export const MINIS: { key: string; label: string; tone: Tone; Mini: React.FC }[] = [
  { key: "brand", label: "Brand", tone: "red", Mini: MiniBrand },
  { key: "web", label: "Website", tone: "blue", Mini: MiniSite },
  { key: "social", label: "Social", tone: "green", Mini: MiniPost },
  { key: "video", label: "Video", tone: "amber", Mini: MiniVideo },
];

/**
 * One piece of work on a card: the mini, its name, and its state. `p` (0–1) is how
 * far a piece still in the making has got; at 1 it flips to Ready. A `picture`
 * (drawn at 300 wide, `pictureH` tall) takes the mini's place.
 */
export const WorkTile: React.FC<{ i: number; w: number; state: "done" | "making"; p?: number; readyAge?: number; flat?: boolean; picture?: React.ReactNode; pictureH?: number }> = ({
  i,
  w,
  state,
  p = 0.7,
  readyAge = DONE,
  flat = false,
  picture,
  pictureH = MH,
}) => {
  const m = MINIS[i];
  const inner = w - 28;
  const s = inner / MW;
  return (
    <Card w={w} pad={14} r={28} style={flat ? { boxShadow: "none" } : undefined}>
      <Scaled s={s} w={MW} h={picture ? pictureH : MH}>
        {picture ?? <m.Mini />}
      </Scaled>
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 44, marginTop: 10, padding: "0 4px" }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, backgroundImage: TONES[m.tone].base }} />
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>{m.label}</div>
        <div style={{ flex: 1 }} />
        {state === "done" || p >= 1 ? (
          <div style={pop(readyAge, 0, 0.3)}>
            <Status fg="#067647" bg="#dcfae6" size={15}>
              <Check size={15} weight="bold" style={{ marginRight: 5 }} />
              Ready
            </Status>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 54, height: 6, borderRadius: 3, background: K.mist, overflow: "hidden" }}>
              <div style={{ width: `${p * 100}%`, height: "100%", backgroundImage: TONES[m.tone].base }} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: K.muted }}>{Math.round(p * 100)}%</div>
          </div>
        )}
      </div>
    </Card>
  );
};

/* ------------------------------------------------------ 04 · launch */

export const Browser: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: "#ffffff", boxShadow: SHADOW.card, overflow: "hidden", position: "relative" }}>
    <div style={{ height: 54, background: K.mist, display: "flex", alignItems: "center", gap: 16, padding: "0 20px", borderBottom: `1px solid ${K.line}` }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, height: 32, borderRadius: 16, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 600, color: K.muted }}>
        <LockSimple size={15} weight="bold" color={K.muted} />
        yourbrand.com
      </div>
      <Status fg="#067647" bg="#dcfae6" size={16}>
        <span style={{ width: 8, height: 8, borderRadius: 4, background: K.green, marginRight: 8, boxShadow: "0 0 0 4px rgba(18,184,134,0.2)" }} />
        Live
      </Status>
    </div>
    <div style={{ position: "relative", height: h - 54 }}>{children}</div>
  </div>
);

/** The client's website, drawn at 800 wide: a dark hero, one photo, real copy. */
export const SitePage: React.FC<{ age?: number }> = ({ age = DONE }) => {
  const link: React.CSSProperties = { fontSize: 13.5, fontWeight: 500, letterSpacing: "-0.01em", color: "rgba(255,255,255,0.78)" };
  const btn: React.CSSProperties = { height: 44, padding: "0 21px", borderRadius: 22, fontSize: 14.5, fontWeight: 600, letterSpacing: "-0.015em", display: "flex", alignItems: "center", whiteSpace: "nowrap" };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: NIGHT, color: "#ffffff" }}>
      <Img src={staticFile("story/poppy.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "62% 50%", transform: `scale(${lerp(1.22, 1, ease(age, 0, 70, EZ.out))})`, transformOrigin: "72% 45%" }} />
      <div style={{ position: "absolute", left: 40, right: 34, top: 22, height: 36, display: "flex", alignItems: "center", gap: 26, opacity: ease(age, 8, 24, EZ.out) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 17, fontWeight: 700, letterSpacing: "-0.03em" }}>
          <BrandMark size={28} />
          Your Brand
        </div>
        <div style={{ flex: 1 }} />
        <span style={link}>Work</span>
        <span style={link}>Studio</span>
        <span style={link}>Journal</span>
        <div style={{ ...btn, height: 36, padding: "0 17px", fontSize: 13.5, background: "rgba(255,255,255,0.14)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22)" }}>Contact us</div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 58, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontSize: 66, fontWeight: 600, letterSpacing: "-0.055em", lineHeight: 0.96 }}>
          <div style={rise(age, 10, 40)}>Made to</div>
          <div style={rise(age, 16, 40)}>stand out.</div>
        </div>
        <div style={{ marginTop: 18, width: 300, fontSize: 16, fontWeight: 400, letterSpacing: "-0.012em", lineHeight: 1.45, color: "rgba(255,255,255,0.74)", ...rise(age, 24) }}>
          Bold ideas grow in the hardest places. We help yours bloom.
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <div style={{ ...btn, background: "#ff6a13", color: "#1a0d04", ...pop(age, 32, 0.5) }}>Get started</div>
          <div style={{ ...btn, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.4)", ...pop(age, 37, 0.5) }}>See our work</div>
        </div>
      </div>
    </div>
  );
};

/** A notification-style toast. */
export const Toast: React.FC<{ w: number; children: React.ReactNode }> = ({ w, children }) => (
  <div style={{ width: w, borderRadius: 26, padding: "16px 22px 16px 16px", display: "flex", alignItems: "center", gap: 14, boxSizing: "border-box", ...glass, background: "rgba(255,255,255,0.9)" }}>
    {children}
  </div>
);

/**
 * The brand's post as it looks in the feed, drawn at 390 × 852. `like`: frames
 * since the post was double-tapped (negative: not yet).
 */
export const PhonePost: React.FC<{ like?: number; copy?: number }> = ({ like = DONE, copy = 1 }) => (
  <div style={{ width: "100%", height: "100%", background: "#ffffff", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 50, padding: "8px 34px 0", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em" }}>
      <span>9:41</span>
      <span style={{ width: 25, height: 12, borderRadius: 4, background: K.ink }} />
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px" }}>
      <BrandMark size={42} />
      <div>
        <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em" }}>yourbrand</div>
        <div style={{ fontSize: 13, fontWeight: 500, color: K.muted }}>Just now</div>
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ height: 34, padding: "0 16px", borderRadius: 17, background: K.ink, color: "#ffffff", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center" }}>Follow</div>
    </div>
    <div style={{ height: 548, position: "relative", overflow: "hidden", background: "#1c1310", color: "#ffffff" }}>
      <Poppy w={840} x={-402} y={76} style={{ maskImage: "linear-gradient(180deg, transparent 0%, #000 22%)" }} />
      <div style={{ position: "absolute", left: 22, top: 26, fontSize: 70, fontWeight: 600, letterSpacing: "-0.06em", lineHeight: 0.94, opacity: copy }}>Stand out.</div>
      <div style={{ position: "absolute", left: 24, top: 104, fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em", color: "rgba(255,255,255,0.78)", opacity: copy }}>The new look is here.</div>
      {like >= 0 && like < 48 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 206, display: "flex", justifyContent: "center", opacity: 1 - ease(like, 30, 46), transform: `translateY(${-26 * ease(like, 26, 48, EZ.in)}px) scale(${lerp(0.2, 1, sp(like, 0, 9, 190, 0.7))}) rotate(-8deg)` }}>
          <Heart size={150} weight="fill" color="#ffffff" style={{ filter: "drop-shadow(0 14px 26px rgba(0,0,0,0.4))" }} />
        </div>
      )}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 18px 0" }}>
      <div style={{ transform: `scale(${like < 0 ? 1 : lerp(0.4, 1, sp(like, 0, 8, 200, 0.7))})` }}>
        <Heart size={32} weight={like < 0 ? "bold" : "fill"} color={like < 0 ? K.ink : "#ff4f6d"} />
      </div>
      <ChatCircle size={31} weight="bold" color={K.ink} />
      <PaperPlaneTilt size={31} weight="bold" color={K.ink} />
    </div>
    <div style={{ padding: "14px 18px 0", fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.4 }}>
      <b style={{ fontWeight: 700 }}>yourbrand</b> A new look, a new site, and a lot more to come.
    </div>
    <div style={{ padding: "12px 18px 0", fontSize: 15, fontWeight: 500, color: K.faint }}>View all comments</div>
  </div>
);

export const SparkLine: React.FC<{ w: number; h: number; color?: string }> = ({ w, h, color = K.green }) => (
  <svg width={w} height={h} viewBox="0 0 60 30" style={{ overflow: "visible" }}>
    <defs>
      <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="0.28" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d="M0 26 L10 22 L20 24 L30 15 L40 17 L50 8 L60 3 L60 30 L0 30 Z" fill="url(#spark-fill)" />
    <path d="M0 26 L10 22 L20 24 L30 15 L40 17 L50 8 L60 3" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={60} cy={3} r={4} fill={color} />
  </svg>
);

