import React from "react";
import { AbsoluteFill } from "remotion";
import { GlowField, PASTEL as C } from "../design/glow";
import { Logo } from "../design/parts";
import { useLay } from "../design/story/lay";
import { TeamCard } from "../design/StyleA";
import { K, TYPE } from "../design/tokens";
import { GlassButton, GlassFace, GlassLabel, GlassLight } from "./Glass";
import { bend, Box, cl, click, creep, dolly, ease, EZ, float, follow, lean, lerp, Look, mixBox, Pointer, Put, ramp, Rig, seen, Shot, sp, span, spline, wave, Window, Words, zoom } from "./kit";
import { Pain } from "./Pain";
import { FILM } from "./photos";
import { Steps } from "./Steps";
import { T } from "./time";

/** Frames of the scene's beats; the camera's are the peaks of its rushes. `picks` is when the finger passes each role. */
const B = {
  card: T.turn - 4,
  words: [T.turn + 4, T.turn + 17, T.turn + 24],
  near: T.turn + 108,
  hand: T.turn + 86,
  picks: [T.turn + 144, T.turn + 161, T.turn + 176, T.turn + 190],
  lean: T.turn + 197,
  button: T.turn + 212,
  click: T.turn + 233,
  through: T.discover,
};
const AWAY = 96;
const THROUGH = 92;
export const TURN_IN = span(T.logo, AWAY)[0];
export const TURN_OUT = span(B.through, THROUGH)[1];

/** A box as an element's place in the frame. */
const at = (b: Box): React.CSSProperties => ({ position: "absolute", left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h });

/**
 * The turn. The desk drops away behind the logo, the logo makes room for the team,
 * and the camera goes along with the hand: down the four roles, which light up as
 * it passes, onto the button, and through it.
 */
export const Turn: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const mid = v ? 758 : H / 2;
  const card = v ? { x: 540, y: 996, s: 1.08, w: 560 } : { x: 1404, y: 540, s: 1.08, w: 640 };
  const row = (i: number) => card.y + (-149 + i * 102) * card.s;
  const btn = { x: card.x, y: card.y + 273 * card.s, w: (card.w - 80) * card.s, h: 84 * card.s };

  // The desk gets smaller and smaller, and is gone.
  const away = ramp(f, T.logo, AWAY);
  const k = zoom(1, 0.16, away);

  // The logo lands from the camera's side, whole. Then it swings round to its place above the headline.
  const LH = v ? 156 : 176;
  const small = v ? { x: cx, y: 318, h: 46 } : { x: 150 + (56 * 1903) / 545 / 2, y: 362, h: 56 };
  const come = ramp(f, T.logo + 3, 92);
  const go = ramp(f, T.turn, 92);
  const way = bend({ x: cx, y: mid + 26 * (1 - come) }, small, go, v ? 0.22 : 0.2);
  const logo = { x: way.x + (v ? 60 : 0) * Math.sin(Math.PI * go), y: way.y, s: zoom(zoom(4.2, 1.05, come), small.h / LH, go) / creep(f, T.logo, T.turn + 30, 0.06 * (1 - go)) };

  // The hand: in from the right, round to the first role, and down all four in one sweep.
  const pass = card.x + (card.w / 2 - (v ? 176 : 196)) * card.s; // left of the checks, so they stay in sight
  const hand = (t: number) => ({
    x: spline(t, [
      [B.hand, W + 60],
      [B.picks[0] + 2, pass + 30 * card.s],
      [B.picks[1] + 6, pass - 12 * card.s],
      [B.picks[3], pass + 22 * card.s],
      [B.button, btn.x + 118 * card.s],
      [B.through + 40, btn.x + 126 * card.s],
    ]),
    y: spline(t, [
      [B.hand, row(0) + (v ? 270 : 200)],
      [B.picks[0] - 6, row(0) + 2],
      [B.picks[0], row(0) + 5],
      [B.picks[1], row(1) + 5],
      [B.picks[2], row(2) + 5],
      [B.picks[3], row(3) + 5],
      [B.button, btn.y + 14 * card.s],
      [B.through + 40, btn.y + 20 * card.s],
    ]),
  });
  const h = hand(f);
  const drag = hand(f + 1).x - hand(f - 1).x;
  const over = B.picks.map((at, i) => (f < at - 30 ? 0 : ease(1 - Math.abs(h.y - row(i)) / (62 * card.s), 0, 0.5)));

  // The camera comes in on the first role and goes where the hand goes, then leans in on the button.
  const near = ramp(f, B.near, 104);
  const leaning = ramp(f, B.lean, 84);
  const thru = ramp(f, B.through, THROUGH);
  const eye = follow(hand, f, 13);
  const watch = ease(f, B.picks[0] - 16, B.picks[0] + 6);
  const close = zoom(v ? 1.76 : 2.44, v ? 1.83 : 2.6, leaning) * creep(f, B.near, B.through, v ? 0.035 : 0.05);
  const aim = {
    x: lerp(lerp(card.x, lerp(card.x, Math.min(eye.x, pass + 30 * card.s), v ? 0.05 : 0.3), watch), btn.x, leaning),
    y: lerp(lerp(row(0) + 40 * card.s, eye.y + 26 * card.s, watch), btn.y, leaning),
    z: close * zoom(1, 2.1, thru),
  };
  const wide = { x: W / 2, y: H / 2, z: 1.0 * creep(f, T.turn, B.near, 0.045) };
  const flat = dolly(wide, aim, near);
  const arc = Math.sin(Math.PI * near);
  const dip = Math.sin(Math.PI * leaning) * (1 - thru);
  const rigged: Rig = { x: flat.x + ((v ? 90 : 150) * arc - (v ? 46 : 90) * dip) / flat.z, y: flat.y - ((v ? 60 : 110) * arc) / flat.z, z: flat.z, rot: -2 * arc + 1.5 * dip };
  // Dead centre on the button by the time it comes loose.
  const cam = float(rigged, f, W, go * (1 - ease(f, B.lean - 10, T.discover - 44)));

  // The field keeps its distance: it moves half as much, and goes soft up close.
  const pz = (1.09 + 0.4 * (cam.z - 1)) * (1 + 0.24 * (1 - go));
  const veil = 1 - ease(f, T.turn - 12, T.turn + 10);
  const rise = f < B.card ? 0 : sp(f, B.card, 13, 82, 1);
  const from = bend({ x: card.x + (v ? 190 : 260), y: card.y + H * 0.62 }, card, rise, 0.26);

  const press = click(f, B.click);
  const lit = Math.max(0.35 * ease(f, B.button - 12, B.button + 4), ease(f, B.click, B.click + 10, EZ.out));

  // The pressed button comes loose and opens: the next scene is inside.
  const fh = btn.h * close * press;
  const face: Box = { ...seen(btn, cam, W, H), w: btn.w * close * press, h: fh, r: fh / 2 };
  const door = mixBox(face, { x: W / 2, y: H / 2, w: W * 1.07, h: H * 1.07, r: 96 }, thru);
  const loose = thru > 0;

  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      {go > 0 && (
        <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2} rot={cam.rot}>
          <Shot
            photo={v ? FILM.meadow.vert : FILM.meadow.land}
            z={(pz * (1 + 0.03 * Math.abs(cam.rot))) / cam.z}
            at={[cam.x, cam.y]}
            rot={-cam.rot * 0.5}
            look={[W / 2 + (cam.x - W / 2) * 0.5, H / 2 + (cam.y - H / 2) * 0.5]}
            blur={(5 * ease(cam.z, 1.05, 1.9, (t) => t)) / cam.z}
          />
          {/* The press lights up the field around the card. */}
          <AbsoluteFill
            style={{ background: `radial-gradient(${v ? 560 : 640}px ${v ? 520 : 430}px at ${btn.x}px ${btn.y}px, rgba(150,212,255,0.95) 0%, rgba(150,212,255,0.55) 45%, rgba(150,212,255,0) 100%)`, mixBlendMode: "screen", opacity: 0.85 * ease(f, B.click, B.click + 14, EZ.out) }}
          />
          {v ? (
            <Put x={cx} y={446} style={{ opacity: 1 - ease(near, 0.1, 0.6, (t) => t) }}>
              {/* A little later here: the logo comes past first. */}
              <Words f={f} at={B.words.map((t) => t + 10)} every={6} lines={[["One", "team."], ["Four", "disciplines."]]} color={K.ink} fresh={K.blue} style={{ ...TYPE.hero, fontSize: 92 }} />
            </Put>
          ) : (
            <Put x={150} y={594} ax={0}>
              <Words f={f} at={B.words} every={6} lines={[["One", "team."], ["Four"], ["disciplines."]]} align="left" color={K.ink} fresh={K.blue} style={{ ...TYPE.hero, fontSize: 122 }} />
            </Put>
          )}
          {f >= B.card && (
            <Put x={from.x + wave(f, 380, 4) * (1 - near)} y={from.y + wave(f, 300, 5) * (1 - near)} s={card.s * lerp(1.1, 1, rise)} rot={lean(f, B.card + 8, 8) * (1 - near) + wave(f, 340, 0.35) * (1 - near)}>
              <TeamCard
                age={f - B.card - 10}
                w={card.w}
                over={over}
                checksAt={B.picks.map((at) => at - B.card - 18)}
                press={press}
                tilt={0}
                button={
                  <div style={{ opacity: loose ? 0 : 1 }}>
                    <GlassButton f={f} w={card.w - 80} h={84} size={31} glow={lit} touch={{ at: B.click + 2, x: card.w / 2 - 40 + 122 }}>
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
          <AbsoluteFill style={{ opacity: ease(f, T.logo - 10, T.logo + 26) }}>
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
        <AbsoluteFill style={{ transformOrigin: `${cx}px ${mid}px`, transform: `translate(${(-60 * Math.sin(Math.PI * away)).toFixed(3)}px, ${(34 * Math.sin(Math.PI * away)).toFixed(3)}px) rotate(${(-7 * away).toFixed(4)}deg)` }}>
          <Window box={{ x: cx, y: lerp(H / 2, mid, away), w: W * k, h: H * k, r: 70 * ease(away, 0, 0.5, (t) => t) }} s={k} o={1 - ease(away, 0.4, 0.8, (t) => t)} blur={8 * ease(away, 0.3, 0.9, (t) => t)}>
            <Pain f={f} />
          </Window>
        </AbsoluteFill>
      )}

      <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2} rot={cam.rot}>
        {come > 0 && (
          <Put x={logo.x} y={logo.y} s={logo.s} style={{ opacity: ease(come, 0.3, 0.75, (t) => t) * (v ? 1 - ease(near, 0.1, 0.6, (t) => t) : 1) }}>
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
            <GlassLabel size={31 * card.s * close * press * zoom(1, 1.3, thru)} o={1 - ease(thru, 0.03, 0.3, (t) => t)}>
              Start a project
            </GlassLabel>
          </div>
        </>
      )}
      <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2} rot={cam.rot}>
        <Pointer
          x={h.x}
          y={h.y}
          s={((v ? 1.9 : 2.1) / zoom(1.25, close, near)) * lerp(1, 0.88, (1 - press) / 0.08)}
          rot={-6 + cl(drag * 0.5, -10, 10)}
          o={f >= B.hand ? 1 - ease(thru, 0.02, 0.2, (t) => t) : 0}
        />
      </Look>
    </AbsoluteFill>
  );
};
