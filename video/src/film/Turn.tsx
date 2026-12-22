import React from "react";
import { AbsoluteFill } from "remotion";
import { GlowField, PASTEL as C } from "../design/glow";
import { Logo } from "../design/parts";
import { useLay } from "../design/story/lay";
import { TeamCard } from "../design/StyleA";
import { K, TYPE } from "../design/tokens";
import { GlassButton, GlassFace, GlassLabel, GlassLight } from "./Glass";
import { Box, CAM, click, dolly, ease, EZ, follow, GLIDE, lerp, Look, mixBox, Pointer, Put, Shot, sp, spline, wave, Window, Words, zoom } from "./kit";
import { Pain } from "./Pain";
import { FILM } from "./photos";
import { Steps } from "./Steps";
import { T } from "./time";

/** Frames of the scene's beats. `picks` is when the finger passes each role. */
const B = {
  away: T.logo - 30,
  still: T.logo + 44,
  move: T.turn - 4,
  land: T.turn + 58,
  card: T.turn + 36,
  hand: T.turn + 108,
  near: T.turn + 128,
  picks: [T.turn + 170, T.turn + 196, T.turn + 222, T.turn + 248],
  button: T.turn + 282,
  click: T.turn + 316,
  through: T.turn + 332,
  open: T.turn + 402,
};
export const TURN_IN = B.away;
export const TURN_OUT = B.open;

/** A box as an element's place in the frame. */
const at = (b: Box): React.CSSProperties => ({ position: "absolute", left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h });

/**
 * The turn. The desk drops away behind the logo, the logo makes room for the
 * team, and the camera goes along with the hand: down the four roles, onto the
 * button, and through it.
 */
export const Turn: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const mid = v ? 758 : H / 2;
  const card = v ? { x: 540, y: 902, s: 0.88 } : { x: 1400, y: 540, s: 1 };
  const row = (i: number) => card.y + (-149 + i * 102) * card.s;
  const btn = { x: card.x, y: card.y + 273 * card.s, w: 640 * card.s, h: 84 * card.s };

  // The desk gets smaller and smaller, and is gone.
  const away = ease(f, B.away, B.still, CAM);
  const k = zoom(1, 0.24, away);

  // The logo lands from the camera's side, whole. Then it goes to its place above the headline.
  const LH = v ? 156 : 176;
  const small = v ? { x: cx, y: 326, h: 46 } : { x: 150 + (56 * 1903) / 545 / 2, y: 362, h: 56 };
  const come = ease(f, B.away + 10, B.still + 14, CAM);
  const go = ease(f, B.move, B.land, CAM);
  const logo = {
    x: lerp(cx, small.x, go),
    y: lerp(mid, small.y, go),
    s: zoom(zoom(3.6, 1.03, come), small.h / LH, go) * (1 - 0.03 * ease(f, B.still - 10, B.move + 20, (t) => t) * (1 - go)),
  };

  // The hand: in from the right, down the checks, across to the button.
  const checks = card.x + 279 * card.s;
  const hand = (t: number) => ({
    x: spline(t, [
      [B.hand, W + 70],
      [B.picks[0] - 8, checks + 5],
      [B.picks[3] + 2, checks + 5],
      [B.button, btn.x + 150 * card.s],
      [B.open, btn.x + 154 * card.s],
    ]),
    y: spline(t, [
      [B.hand, row(0) + (v ? 230 : 190)],
      ...B.picks.flatMap((on, i): [number, number][] => [
        [on - 6, row(i) + 2],
        [on + 5, row(i) + 7],
      ]),
      [B.button, btn.y + 14 * card.s],
      [B.open, btn.y + 16 * card.s],
    ]),
  });
  const h = hand(f);
  const tap = B.picks.reduce((d, at) => d + 0.07 * ease(f, at - 6, at - 1) * (1 - ease(f, at + 2, at + 11)), 0);

  // The camera comes in on the hand and goes where it goes, then leans in on the button.
  const lean = ease(f, B.picks[3] + 4, B.button + 8, CAM);
  const thru = ease(f, B.through, B.open, GLIDE);
  const seen = follow((t) => ({ x: hand(t).x, y: hand(t).y }), f, 16);
  const near = ease(f, B.near, B.picks[0] + 8, CAM);
  const close = zoom(v ? 1.62 : 1.86, v ? 1.8 : 2.3, lean) * (1 + 0.03 * ease(f, B.button, B.through, (t) => t));
  const aim = {
    x: lerp(lerp(card.x, seen.x, v ? 0.12 : 0.3), btn.x, lean),
    y: lerp(seen.y, btn.y, lean),
    z: close * zoom(1, 2.2, thru),
  };
  const drift = 1 + 0.02 * (1 - ease(f, B.move, B.near + 20, (t) => t));
  const cam = dolly({ x: W / 2, y: H / 2, z: drift }, aim, near);

  // The field keeps its distance: it moves half as much, and goes soft up close.
  const pz = (1.06 + 0.4 * (cam.z - 1)) * (1 + 0.16 * (1 - ease(f, B.move, B.land + 40, CAM)));
  const veil = 1 - ease(f, B.move + 2, B.land - 6);
  const rise = f < B.card ? 0 : sp(f, B.card, 17, 70, 1);

  const press = click(f, B.click);
  const over = ease(f, B.button - 14, B.button + 6);
  const lit = Math.max(0.35 * over, ease(f, B.click, B.click + 10, EZ.out));

  // The pressed button comes loose and opens: the next scene is inside.
  const fh = btn.h * close * press;
  const face: Box = { x: W / 2, y: H / 2, w: btn.w * close * press, h: fh, r: fh / 2 };
  const door = mixBox(face, { x: W / 2, y: H / 2, w: W * 1.07, h: H * 1.07, r: 96 }, thru);

  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      {f >= B.move && (
        <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2}>
          <Shot
            photo={v ? FILM.meadow.vert : FILM.meadow.land}
            z={pz / cam.z}
            at={[cam.x, cam.y]}
            look={[W / 2 + (cam.x - W / 2) * 0.5, H / 2 + (cam.y - H / 2) * 0.5]}
            blur={(5 * ease(cam.z, 1.05, 1.9, (t) => t)) / cam.z}
          />
          {/* The press lights up the field around the card. */}
          <AbsoluteFill
            style={{ background: `radial-gradient(${v ? 560 : 640}px ${v ? 520 : 430}px at ${btn.x}px ${btn.y}px, rgba(150,212,255,0.95) 0%, rgba(150,212,255,0.55) 45%, rgba(150,212,255,0) 100%)`, mixBlendMode: "screen", opacity: 0.85 * ease(f, B.click, B.click + 14, EZ.out) }}
          />
          {v ? (
            <Put x={cx} y={452} style={{ opacity: 1 - ease(near, 0.1, 0.75, (t) => t) }}>
              <Words f={f} at={[B.land - 22, B.land - 2]} every={7} lines={[["One", "team."], ["Four", "disciplines."]]} color={K.ink} fresh={K.blue} style={{ ...TYPE.hero, fontSize: 92 }} />
            </Put>
          ) : (
            <Put x={150} y={594} ax={0}>
              <Words f={f} at={[B.land - 22, B.land - 2, B.land + 8]} every={7} lines={[["One", "team."], ["Four"], ["disciplines."]]} align="left" color={K.ink} fresh={K.blue} style={{ ...TYPE.hero, fontSize: 122 }} />
            </Put>
          )}
          {f >= B.card && (
            <Put x={card.x} y={card.y + (1 - rise) * H * 0.62 + wave(f, 300, 3) * (1 - near)} s={card.s * lerp(1.12, 1, rise)} rot={(1 - rise) * 4}>
              <TeamCard
                age={f - B.card - 6}
                checksAt={B.picks.map((at) => at - B.card - 6)}
                press={press}
                tilt={0}
                button={
                  <div style={{ opacity: thru > 0 ? 0 : 1 }}>
                    <GlassButton f={f} w={640} h={84} size={31} glow={lit} touch={{ at: B.click + 2, x: 472 }}>
                      Start a project
                    </GlassButton>
                  </div>
                }
              />
            </Put>
          )}
        </Look>
      )}

      {/* White, with a breath of colour, while the logo has the frame to itself. */}
      {veil > 0 && (
        <AbsoluteFill style={{ background: "#ffffff", opacity: veil }}>
          <AbsoluteFill style={{ opacity: ease(f, B.away + 20, B.still) }}>
            <GlowField
              blobs={[
                { x: cx + (v ? -160 : -330), y: mid + 60, r: v ? 620 : 760, c: C.blue, o: 0.42 },
                { x: cx + (v ? 190 : 360), y: mid - 50, r: v ? 560 : 700, c: C.lavender, o: 0.42 },
              ]}
            />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {away < 1 && (
        <Window box={{ x: cx, y: lerp(H / 2, mid, away), w: W * k, h: H * k, r: 70 * ease(away, 0, 0.6, (t) => t) }} s={k} o={1 - ease(away, 0.42, 0.84, (t) => t)} blur={10 * ease(away, 0.3, 0.9, (t) => t)}>
          <Pain f={f} />
        </Window>
      )}

      <Look x={cam.x} y={cam.y} z={go < 1 ? 1 : cam.z} ax={go < 1 ? cam.x : W / 2} ay={go < 1 ? cam.y : H / 2}>
        {come > 0 && (
          <Put x={logo.x} y={logo.y} s={logo.s} style={{ opacity: ease(come, 0.22, 0.78, (t) => t) * (v ? 1 - ease(near, 0.1, 0.75, (t) => t) : 1), filter: come < 0.995 ? `blur(${(20 * (1 - come)).toFixed(2)}px)` : undefined }}>
            <Logo h={LH} />
          </Put>
        )}
      </Look>

      {thru > 0 && (
        <>
          <div style={at(door)}>
            <GlassLight h={fh} r={door.r} glow={lit} />
          </div>
          <Window box={door} s={lerp(0.62, 1, thru)} bg="#ffffff">
            <Steps f={f} />
          </Window>
          <div style={at(door)}>
            <GlassFace f={f} h={fh} r={door.r} o={1 - ease(thru, 0.05, 0.6, (t) => t)} />
            <GlassLabel size={31 * card.s * close * press * zoom(1, 1.3, thru)} o={1 - ease(f, B.through, B.through + 13)}>
              Start a project
            </GlassLabel>
          </div>
        </>
      )}
      <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2}>
        <Pointer x={h.x} y={h.y} s={(v ? 1.35 : 1.5) * zoom(1, 0.72, near) * (1 - tap) * lerp(1, 0.9, (1 - press) / 0.08)} o={f >= B.hand ? 1 - ease(f, B.through + 2, B.through + 18) : 0} />
      </Look>
    </AbsoluteFill>
  );
};
