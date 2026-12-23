import React from "react";
import { Code, Megaphone, PenNib, VideoCamera } from "@phosphor-icons/react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { INTER } from "../theme";
import { K, Tone, TONES } from "./tokens";

export { Hand, Arrow } from "../hire/kit";

/** A full 1920 × 1080 design frame on one of MTC's grounds. */
export const Frame: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden", fontFamily: INTER, color: K.ink }}>{children}</AbsoluteFill>
);

/** Absolutely placed box, centred on (x, y) in frame pixels. */
export const Place: React.FC<{ x: number; y: number; rot?: number; s?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x,
  y,
  rot = 0,
  s = 1,
  children,
  style,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: "max-content", transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, ...style }}>{children}</div>
  </div>
);

/** MTC's sticker pill: one discipline colour under a white edge, with a shine. */
export const Sticker: React.FC<{ tone: Tone; size?: number; shine?: number; children: React.ReactNode }> = ({ tone, size = 32, shine = 0, children }) => (
  <div
    style={{
      display: "inline-block",
      padding: `${size * 0.62}px ${size * 1.1}px`,
      borderRadius: 999,
      border: `${Math.round(size * 0.21)}px solid #ffffff`,
      backgroundImage: `linear-gradient(100deg, transparent 42%, rgba(255,255,255,0.42) 49%, rgba(255,255,255,0.1) 53%, transparent 58%), ${TONES[tone].base}`,
      backgroundSize: "300% 100%, 100% 100%",
      backgroundPosition: `${50 - shine}% 0, 0 0`,
      backgroundRepeat: "no-repeat",
      backgroundClip: "padding-box",
      color: TONES[tone].fg,
      fontFamily: INTER,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.2,
      letterSpacing: "-0.02em",
      whiteSpace: "nowrap",
      boxShadow: `0 ${size * 0.8}px ${size * 1.6}px -${size * 0.7}px rgba(0,0,0,0.4)`,
    }}
  >
    {children}
  </div>
);

export type EmojiName =
  | "eyes"
  | "rocket"
  | "waving-hand"
  | "party-popper"
  | "sparkles"
  | "hourglass-not-done"
  | "face-with-spiral-eyes"
  | "artist-palette"
  | "light-bulb"
  | "bullseye"
  | "clapper-board"
  | "star-struck"
  | "calendar";

/** A white edge, `r` wide, around a picture that is cut out. */
export const whiteEdge = (r: number) => `drop-shadow(${r}px 0 0 #fff) drop-shadow(${-r}px 0 0 #fff) drop-shadow(0 ${r}px 0 #fff) drop-shadow(0 ${-r}px 0 #fff)`;

/** A 3D emoji cut out like a sticker, with a white edge: `edge` wide, or drawn by a filter of its own (Fluent Emoji, MIT). */
export const EmojiSticker: React.FC<{ name: EmojiName; size: number; edge?: number; white?: string }> = ({ name, size, edge = 5, white = whiteEdge(edge) }) => (
  <Img
    src={staticFile(`emoji/${name}.webp`)}
    style={{
      display: "block",
      width: size,
      height: size,
      filter: `${white} drop-shadow(0 ${size * 0.14}px ${size * 0.16}px rgba(0,0,0,0.2))`,
    }}
  />
);

/** The official MTC logo, exactly as delivered (never recoloured or redrawn). */
export const Logo: React.FC<{ h: number; white?: boolean }> = ({ h, white = false }) => (
  <Img src={staticFile(white ? "mtc-logo-white.png" : "mtc-logo.png")} style={{ display: "block", height: h, width: (h * 1903) / 545 }} />
);

/** The official app icon (white M on the brand blue). */
export const AppIcon: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.27, overflow: "hidden", flexShrink: 0, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.04)" }}>
    <Img src={staticFile("mtc-icon.png")} style={{ width: size, height: size, display: "block" }} />
  </div>
);

const ROLE_ICONS = { red: PenNib, blue: Code, green: Megaphone, amber: VideoCamera } as const;

/** A round badge in a discipline colour with its icon. */
export const RoleBadge: React.FC<{ tone: Tone; size: number }> = ({ tone, size }) => {
  const Ic = ROLE_ICONS[tone];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: TONES[tone].base,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)",
      }}
    >
      <Ic size={size * 0.5} weight="bold" color={TONES[tone].fg} />
    </div>
  );
};

/** Hero type that keeps every line on one line. */
export const Lines: React.FC<{ lines: React.ReactNode[]; style: React.CSSProperties; align?: "left" | "center" }> = ({ lines, style, align = "center" }) => (
  <div style={{ textAlign: align, whiteSpace: "nowrap", ...style }}>
    {lines.map((l, i) => (
      <div key={i}>{l}</div>
    ))}
  </div>
);
