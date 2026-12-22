import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { INTER } from "../../theme";
import { K } from "../tokens";
import { useLay } from "./lay";

/*
 * The client's photographs, where the animation meets the real world: a messy
 * desk for the problem, open sky for the relief, a laptop and a phone for the
 * finished work. Screens are measured in photo pixels, so whatever is drawn
 * inside one stays locked to the device however the camera moves.
 */

type Screen = { x: number; y: number; w: number; h: number; r: number; rot?: number };
export type Photo = { src: string; w: number; h: number; screen?: Screen };
type PhotoName = "desk" | "meadow" | "laptop" | "phone";

/** `vert` stays null until the 9:16 photo exists; the scene then keeps its white ground. */
export const PHOTOS: Record<PhotoName, { land: Photo | null; vert: Photo | null }> = {
  desk: { land: { src: "story/desk-16x9.jpg", w: 1672, h: 941 }, vert: { src: "story/desk-9x16.jpg", w: 941, h: 1672 } },
  meadow: { land: { src: "story/meadow-16x9.jpg", w: 1672, h: 941 }, vert: { src: "story/meadow-9x16.jpg", w: 941, h: 1672 } },
  laptop: { land: { src: "story/laptop-16x9.jpg", w: 1672, h: 941, screen: { x: 432, y: 185, w: 807, h: 495, r: 2 } }, vert: { src: "story/laptop-9x16.jpg", w: 941, h: 1672, screen: { x: 168, y: 668, w: 604, h: 379, r: 2 } } },
  phone: { land: { src: "story/phone-16x9.jpg", w: 1672, h: 941, screen: { x: 645, y: 45, w: 377, h: 824, r: 38, rot: -0.2 } }, vert: { src: "story/phone-9x16.jpg", w: 941, h: 1672, screen: { x: 304, y: 415, w: 339, h: 756, r: 35, rot: -0.1 } } },
};

export const usePhoto = (name: PhotoName): Photo | null => {
  const { v } = useLay();
  return v ? PHOTOS[name].vert : PHOTOS[name].land;
};

/** The black frame around both photographed screens. */
const BEZEL = "#0d0b0b";
const EDGE = 1.5;
/** The eight places around a photo, counted in photos, where its mirror images go. */
const AROUND = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => [x, y])).filter(([x, y]) => x !== 0 || y !== 0);

/**
 * A full-bleed photo. `zoom` pushes in around `focus` (0–1 of the photo).
 * `base` is the width the screen content is designed at; it is scaled to fit.
 * `bg` lies under the photo; it can show as a thin dark line where a shot is cut
 * to a rounded shape. `layer` draws the screen's content on its own layer, that many times larger, so the
 * text on the screen glides with a slow camera instead of ticking by pixels.
 */
export const PhotoGround: React.FC<{
  photo: Photo;
  zoom?: number;
  focus?: [number, number];
  blur?: number;
  shade?: string;
  base?: number;
  layer?: number | null;
  bg?: string;
  bleed?: boolean;
  screen?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ photo, zoom = 1, focus = [0.5, 0.5], blur = 0, shade, base = 800, layer = null, bg = K.ink, bleed = false, screen, children }) => {
  const { W, H } = useLay();
  const k = Math.max(W / photo.w, H / photo.h) * zoom;
  const left = (W - photo.w * k) * focus[0];
  const top = (H - photo.h * k) * focus[1];
  const s = photo.screen;
  return (
    <AbsoluteFill style={{ background: bg, overflow: bleed ? undefined : "hidden", fontFamily: INTER, color: K.ink }}>
      <div style={{ position: "absolute", left, top, width: photo.w * k, height: photo.h * k }}>
        {bleed &&
          // Mirrored all around, for a pan that goes past its edges.
          AROUND.map(([x, y]) => (
            <Img
              key={`${x} ${y}`}
              src={staticFile(photo.src)}
              style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", transform: `translate(${x * 99.9}%, ${y * 99.9}%) scale(${x ? -1 : 1}, ${y ? -1 : 1})` }}
            />
          ))}
        <Img src={staticFile(photo.src)} style={{ display: "block", position: bleed ? "relative" : undefined, width: "100%", height: "100%", filter: blur ? `blur(${blur}px)` : undefined, transform: blur ? "scale(1.02)" : undefined }} />
        {s && screen && (
          // A dark plate a hair wider than the glass: the photographed screen is white, and would show as a bright line along the soft edge.
          <div style={{ position: "absolute", left: s.x * k - EDGE, top: s.y * k - EDGE, width: s.w * k + EDGE * 2, height: s.h * k + EDGE * 2, borderRadius: s.r * k + EDGE, background: BEZEL, transform: `rotate(${s.rot ?? 0}deg)` }} />
        )}
        {s && screen && (
          <div style={{ position: "absolute", left: s.x * k, top: s.y * k, width: s.w * k, height: s.h * k, borderRadius: s.r * k, overflow: "hidden", background: BEZEL, transform: `rotate(${s.rot ?? 0}deg)` }}>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${(s.w * k) / base / (layer ?? 1)})`, transformOrigin: "0 0", willChange: layer ? "transform" : undefined }}>
              <div style={{ position: "relative", width: base, height: (base * s.h) / s.w, zoom: layer ?? 1 }}>{screen}</div>
            </div>
            {/* The room's light on the glass, so the screen belongs to the photo. */}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,244,222,0.2) 0%, rgba(255,244,222,0.05) 32%, rgba(255,255,255,0) 50%)" }} />
          </div>
        )}
      </div>
      {shade && <AbsoluteFill style={{ background: shade }} />}
      {children}
    </AbsoluteFill>
  );
};
