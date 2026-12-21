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
import { AbsoluteFill } from "remotion";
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
  background: "rgba(255,255,255,0.78)",
  boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.95), 0 1px 2px rgba(16,24,40,0.05), 0 18px 40px -20px rgba(16,24,40,0.3)",
  backdropFilter: "blur(24px) saturate(1.5)",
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

export const JobPost: React.FC = () => (
  <Card w={500} pad={30} r={36}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <IconTile icon={Briefcase} bg="#ffe9e4" fg={K.red} size={60} />
      <div>
        <div style={{ fontSize: 18, fontWeight: 600, color: K.muted }}>Job post · Full-time</div>
        <div style={{ fontSize: 29, fontWeight: 700, letterSpacing: "-0.025em", marginTop: 2 }}>Graphic designer</div>
      </div>
    </div>
    <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 28 }}>
      <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 0.86 }}>214</div>
      <div style={{ fontSize: 25, fontWeight: 500, color: K.muted, letterSpacing: "-0.015em" }}>applicants</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", marginTop: 24 }}>
      {PEOPLE.map((p, i) => (
        <div key={p.t} style={{ marginLeft: i ? -12 : 0 }}>
          <Avatar t={p.t} bg={p.bg} size={46} />
        </div>
      ))}
      <div style={{ marginLeft: 14, fontSize: 20, fontWeight: 600, color: K.muted }}>+209 more</div>
    </div>
    <div style={{ marginTop: 26 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 600, color: K.muted }}>
        <span>Reviewed</span>
        <span>12 of 214</span>
      </div>
      <div style={{ height: 10, borderRadius: 5, background: K.mist, marginTop: 10, overflow: "hidden" }}>
        <div style={{ width: "6%", height: "100%", background: K.red, borderRadius: 5 }} />
      </div>
    </div>
    <div style={{ position: "absolute", right: -24, top: -24 }}>
      <Badge n="99+" />
    </div>
  </Card>
);

const SLOTS = [
  { d: "Mon", t: "9:00", role: "Designer", tone: "red" as Tone, tag: null },
  { d: "Tue", t: "11:30", role: "Developer", tone: "blue" as Tone, tag: null },
  { d: "Wed", t: "2:00", role: "Social media", tone: "green" as Tone, tag: "Moved" },
  { d: "Thu", t: "4:30", role: "Video editor", tone: "amber" as Tone, tag: null },
];

export const Interviews: React.FC = () => (
  <Card w={430} pad={26} r={32}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
      <IconTile icon={CalendarBlank} bg="#fff1d6" fg="#c77a00" size={48} />
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Interviews</div>
      <div style={{ flex: 1 }} />
      <div style={{ fontSize: 17, fontWeight: 600, color: K.muted }}>This week</div>
    </div>
    {SLOTS.map((s) => (
      <div key={s.d} style={{ display: "flex", alignItems: "center", gap: 14, height: 62, borderTop: `1px solid ${K.line}` }}>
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

export const Inbox: React.FC = () => (
  <Card w={430} pad={26} r={32}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
      <IconTile icon={EnvelopeSimple} bg="#e3ebff" fg={K.hueBlue} size={48} />
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Inbox</div>
      <div style={{ flex: 1 }} />
      <div style={{ fontSize: 17, fontWeight: 600, color: K.muted }}>3 new</div>
    </div>
    {MAILS.map((m) => (
      <div key={m.a} style={{ display: "flex", alignItems: "center", gap: 14, height: 70, borderTop: `1px solid ${K.line}` }}>
        <Avatar t={m.a} bg={m.bg} size={42} ring={m.bg} />
        <div>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.015em" }}>{m.who}</div>
          <div style={{ fontSize: 16, fontWeight: 500, color: K.muted }}>{m.sub}</div>
        </div>
        <div style={{ flex: 1 }} />
        <Status fg={m.fg} bg={m.tbg} size={15}>
          {m.tag}
        </Status>
      </div>
    ))}
  </Card>
);

/* ------------------------------------------------------ 01 · the call */

const CallTile: React.FC<{ bg: string; name: string; speaking?: boolean; children: React.ReactNode }> = ({ bg, name, speaking = false, children }) => (
  <div
    style={{
      flex: 1,
      height: 196,
      borderRadius: 24,
      background: bg,
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: speaking ? `inset 0 0 0 4px ${K.green}` : "none",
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
      {name}
    </div>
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

export const CallCard: React.FC = () => (
  <Card w={640} pad={22} r={38}>
    <div style={{ display: "flex", alignItems: "center", height: 40, padding: "0 6px" }}>
      <div style={{ fontSize: 23, fontWeight: 700, letterSpacing: "-0.02em" }}>Kickoff call</div>
      <div style={{ flex: 1 }} />
      <Status fg="#067647" bg="#dcfae6" size={16}>
        <span style={{ width: 8, height: 8, borderRadius: 4, background: K.green, marginRight: 8 }} />
        Live · 12:48
      </Status>
    </div>
    <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
      <CallTile bg="linear-gradient(140deg, #fff0d4 0%, #ffdcc8 100%)" name="You">
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: SHADOW.soft }}>
          <User size={48} weight="fill" color="#f0a14e" />
        </div>
      </CallTile>
      <CallTile bg="linear-gradient(140deg, #dfe7ff 0%, #ece0ff 100%)" name="MTC" speaking>
        <div style={{ borderRadius: 26, boxShadow: SHADOW.soft }}>
          <AppIcon size={96} />
        </div>
      </CallTile>
    </div>
    <div style={{ marginTop: 18, padding: "0 6px", fontSize: 15, fontWeight: 700, color: K.faint, textTransform: "uppercase", letterSpacing: "0.06em" }}>Notes</div>
    <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
      {["Your business", "Your goals", "Your audience"].map((t) => (
        <NoteChip key={t} t={t} />
      ))}
    </div>
    <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 20 }}>
      <RoundBtn icon={Microphone} />
      <RoundBtn icon={VideoCamera} />
      <RoundBtn icon={PhoneDisconnect} red />
    </div>
  </Card>
);

/* ------------------------------------------------------ 02 · the plan */

const PLAN = [
  { t: "Goals & audience", done: true },
  { t: "Brand direction", done: true },
  { t: "Website map", done: true },
  { t: "Content plan", done: false },
];

export const PlanCard: React.FC = () => (
  <Card w={640} pad={26} r={38}>
    <div style={{ display: "flex", alignItems: "center", height: 44 }}>
      <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: "-0.02em" }}>Project plan</div>
      <div style={{ flex: 1 }} />
      <Status fg="#067647" bg="#dcfae6" size={16}>
        <Check size={16} weight="bold" style={{ marginRight: 6 }} />
        Approved
      </Status>
    </div>
    <div style={{ marginTop: 18, fontSize: 15, fontWeight: 700, color: K.faint, textTransform: "uppercase", letterSpacing: "0.06em" }}>Brand direction</div>
    <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
      {["#1d1d1f", "#ff7a59", "#ffc66e", "#8fe3c3"].map((c) => (
        <div key={c} style={{ flex: 1, height: 92, borderRadius: 20, background: c, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.05)" }} />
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
        }}
      >
        Aa
      </div>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 20 }}>
      {PLAN.map((p) => (
        <div key={p.t} style={{ display: "flex", alignItems: "center", gap: 14, height: 56, padding: "0 16px", borderRadius: 18, background: p.done ? "#f3fbf7" : K.mist }}>
          {p.done ? (
            <CheckDot size={30} />
          ) : (
            <div style={{ width: 30, height: 30, borderRadius: 15, boxShadow: `inset 0 0 0 2.5px ${K.lineStrong}`, background: "#ffffff" }} />
          )}
          <div style={{ fontSize: 21, fontWeight: 600, letterSpacing: "-0.015em" }}>{p.t}</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontSize: 17, fontWeight: 600, color: p.done ? "#067647" : K.faint }}>{p.done ? "Done" : "Next"}</div>
        </div>
      ))}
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

export const BrandMark: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.3,
      background: "linear-gradient(135deg, #ff7a59 0%, #ff5c8a 100%)",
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

const MW = 300;
const MH = 180;

export const MiniBrand: React.FC = () => (
  <div style={{ width: MW, height: MH, borderRadius: 18, background: "linear-gradient(140deg, #ffe7de 0%, #ffe0ee 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <BrandMark size={58} />
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.04em" }}>Your Brand</div>
    </div>
    <div style={{ display: "flex", gap: 8 }}>
      {["#1d1d1f", "#ff7a59", "#ffc66e", "#8fe3c3"].map((c) => (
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

/** Abstract hero art: shapes, no photos. */
const Art: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ position: "relative", width: 120 * s, height: 120 * s, flexShrink: 0 }}>
    <div style={{ position: "absolute", left: 18 * s, top: 6 * s, width: 96 * s, height: 96 * s, borderRadius: "50%", background: "linear-gradient(140deg, #ffc66e 0%, #ff7a59 60%, #ff5c8a 100%)" }} />
    <div style={{ position: "absolute", left: 0, top: 58 * s, width: 64 * s, height: 58 * s, borderRadius: 18 * s, background: "linear-gradient(140deg, #c9b8ff 0%, #9ab6ff 100%)", opacity: 0.95 }} />
    <div style={{ position: "absolute", left: 84 * s, top: 82 * s, width: 30 * s, height: 30 * s, borderRadius: "50%", background: "#8fe3c3" }} />
  </div>
);

export const MiniSite: React.FC = () => (
  <div style={{ width: MW, height: MH, borderRadius: 18, background: "#ffffff", boxShadow: `inset 0 0 0 1.5px ${K.line}`, overflow: "hidden" }}>
    <div style={{ height: 28, background: K.mist, display: "flex", alignItems: "center", gap: 10, padding: "0 12px" }}>
      <Dots />
      <div style={{ flex: 1, height: 14, borderRadius: 7, background: "#ffffff" }} />
    </div>
    <div style={{ display: "flex", alignItems: "center", padding: "14px 16px 0 18px", gap: 8 }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.02 }}>
          Your brand,
          <br />
          online.
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
          <Bar w={110} />
          <Bar w={80} />
        </div>
        <div style={{ width: 72, height: 22, borderRadius: 11, background: K.ink, marginTop: 12 }} />
      </div>
      <Art s={0.95} />
    </div>
  </div>
);

export const MiniPost: React.FC = () => (
  <div style={{ width: MW, height: MH, borderRadius: 18, background: "#ffffff", boxShadow: `inset 0 0 0 1.5px ${K.line}`, display: "flex", gap: 14, padding: 12, boxSizing: "border-box" }}>
    <div style={{ width: 156, height: 156, borderRadius: 14, background: "linear-gradient(160deg, #ffe3b3 0%, #ffc2d8 55%, #cdbcff 100%)", position: "relative", overflow: "hidden", flexShrink: 0 }}>
      <div style={{ position: "absolute", left: 50, top: 30, width: 56, height: 56, borderRadius: 28, background: "rgba(255,255,255,0.85)" }} />
      <div style={{ position: "absolute", left: -20, top: 104, width: 200, height: 90, borderRadius: "50%", background: "rgba(255,255,255,0.45)" }} />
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
  <div style={{ width: MW, height: MH, borderRadius: 18, background: "linear-gradient(150deg, #a6d0ff 0%, #cdbcff 55%, #ffc2d8 100%)", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 22, top: 26, width: 70, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.55)" }} />
    <div style={{ position: "absolute", left: 150, top: 60, width: 170, height: 120, borderRadius: 30, background: "rgba(255,255,255,0.32)", transform: "rotate(-12deg)" }} />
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

/** One piece of work on a card: the mini, its name, and its state. */
export const WorkTile: React.FC<{ i: number; w: number; state: "done" | "making" }> = ({ i, w, state }) => {
  const m = MINIS[i];
  const inner = w - 28;
  const s = inner / MW;
  return (
    <Card w={w} pad={14} r={28}>
      <Scaled s={s} w={MW} h={MH}>
        <m.Mini />
      </Scaled>
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 44, marginTop: 10, padding: "0 4px" }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, backgroundImage: TONES[m.tone].base }} />
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>{m.label}</div>
        <div style={{ flex: 1 }} />
        {state === "done" ? (
          <Status fg="#067647" bg="#dcfae6" size={15}>
            <Check size={15} weight="bold" style={{ marginRight: 5 }} />
            Ready
          </Status>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 54, height: 6, borderRadius: 3, background: K.mist, overflow: "hidden" }}>
              <div style={{ width: "70%", height: "100%", backgroundImage: TONES[m.tone].base }} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: K.muted }}>70%</div>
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

export const SitePage: React.FC<{ art?: number }> = ({ art = 2 }) => (
  <div style={{ padding: "22px 34px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <BrandMark size={34} />
      <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.035em" }}>Your Brand</div>
      <div style={{ flex: 1 }} />
      <Bar w={46} />
      <Bar w={52} />
      <Bar w={40} />
      <div style={{ width: 74, height: 32, borderRadius: 16, background: K.ink, marginLeft: 8 }} />
    </div>
    <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.98 }}>
          Your brand,
          <br />
          online.
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9, marginTop: 18 }}>
          <Bar w={230} h={9} />
          <Bar w={170} h={9} />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
          <div style={{ height: 42, padding: "0 20px", borderRadius: 21, background: K.ink, color: "#fff", fontSize: 16, fontWeight: 600, display: "flex", alignItems: "center" }}>Get started</div>
          <div style={{ height: 42, padding: "0 20px", borderRadius: 21, background: K.mist, fontSize: 16, fontWeight: 600, display: "flex", alignItems: "center" }}>Learn more</div>
        </div>
      </div>
      <Art s={art} />
    </div>
  </div>
);

/** The brand's post as it looks in the feed, drawn at 390 × 852. */
export const PhonePost: React.FC = () => (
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
    <div style={{ height: 548, position: "relative", overflow: "hidden", background: "linear-gradient(165deg, #ffe3b3 0%, #ffc2d8 55%, #cdbcff 100%)" }}>
      <div style={{ position: "absolute", left: 26, top: 30, fontSize: 58, fontWeight: 900, letterSpacing: "-0.055em", lineHeight: 0.92 }}>
        Say hello
        <br />
        to new.
      </div>
      <div style={{ position: "absolute", left: 90, top: 236 }}>
        <Art s={2.3} />
      </div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 18px 0" }}>
      <Heart size={32} weight="fill" color="#ff4f6d" />
      <ChatCircle size={31} weight="bold" color={K.ink} />
      <PaperPlaneTilt size={31} weight="bold" color={K.ink} />
    </div>
    <div style={{ padding: "14px 18px 0", fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.4 }}>
      <b style={{ fontWeight: 700 }}>yourbrand</b> A new look, a new site, and a lot more to come.
    </div>
    <div style={{ padding: "12px 18px 0", fontSize: 15, fontWeight: 500, color: K.faint }}>View all comments</div>
  </div>
);

/** A notification-style toast. */
export const Toast: React.FC<{ w: number; children: React.ReactNode }> = ({ w, children }) => (
  <div style={{ width: w, borderRadius: 26, padding: "16px 22px 16px 16px", display: "flex", alignItems: "center", gap: 14, boxSizing: "border-box", ...glass, background: "rgba(255,255,255,0.9)" }}>
    {children}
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

