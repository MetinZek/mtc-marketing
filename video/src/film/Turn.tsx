import React from "react";
import { AbsoluteFill } from "remotion";
import { GlowField, PASTEL as C } from "../design/glow";
import { Logo } from "../design/parts";
import { useLay } from "../design/story/lay";
import { TeamCard } from "../design/StyleA";
import { K, TYPE } from "../design/tokens";
import { GlassButton, GlassFace, GlassLabel, GlassLight } from "./Glass";
import { Box, cl, click, creep, ease, EZ, land, lerp, Look, mixBox, Pointer, Put, ramp, Rig, seen, Shot, span, spline, Window, Words, zoom } from "./kit";
import { FILM } from "./photos";
import { Steps } from "./Steps";
import { T } from "./time";

/** Frames of the scene's beats; the camera's are the peaks of its moves. `picks` is when the finger passes each role. */
const B = {
  card: T.turn - 5,
  words: [T.turn + 2, T.turn + 11, T.turn + 15],
  // It comes in while we still see the whole team. The cut brings us close just as it reaches the first role.
  hand: T.team - 58,
  picks: [T.team + 7, T.team + 24, T.team + 39, T.team + 54],
  lean: T.team + 73,
  button: T.team + 82,
  click: T.team + 94,
  through: T.discover,
};
const THROUGH = 68;
/** The card brings its rows along: they are already coming in when it is still on its way. */
const EARLY = 6;
export const TURN_OUT = span(B.through, THROUGH)[1];

/** A box as an element's place in the frame. */
const at = (b: Box): React.CSSProperties => ({ position: "absolute", left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h });

/**
 * The turn. On the cut the logo lands the move the desk began, and at once makes room
 * for the team. The hand comes in, and the moment it is on the card a second cut takes us
 * close: the four roles light up as it passes them, then the button, and through it.
 * Everything but the hand moves in a straight line.
 */
export const Turn: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const mid = v ? 758 : H / 2;
  const card = v ? { x: 540, y: 996, s: 1.08, w: 560 } : { x: 1404, y: 540, s: 1.08, w: 640 };
  const row = (i: number) => card.y + (-149 + i * 102) * card.s;
  const btn = { x: card.x, y: card.y + 273 * card.s, w: (card.w - 80) * card.s, h: 84 * card.s };

  // A hard cut to the close-up. A frame's samples must not fall on both sides of it.
  const close = Math.round(f) >= T.team;

  // The logo is already on its way when it comes in, and lands whole. Then it goes straight up to its place above the headline.
  const LH = v ? 156 : 176;
  const small = v ? { x: cx, y: 318, h: 46 } : { x: 150 + (56 * 1903) / 545 / 2, y: 362, h: 56 };
  const go = ramp(f, T.turn, 64);
  const logo = { x: lerp(cx, small.x, go), y: lerp(mid, small.y, go), s: zoom(zoom(1.62, 1, land(f, T.logo, 48)), small.h / LH, go) };

  // The hand: in from the right, round to the first role, and down all four in one sweep.
  const pass = card.x + (card.w / 2 - (v ? 176 : 196)) * card.s; // left of the checks, so they stay in sight
  const hand = (t: number) => ({
    x: spline(t, [
      [B.hand, W + 70],
      // In a wide frame the card is close to the edge: up beside it first, then in.
      ...(v ? [] : [[B.picks[0] - 20, card.x + (card.w / 2 + 40) * card.s] as [number, number]]),
      [B.picks[0] + 2, pass + 34 * card.s],
      [B.picks[1] + 7, pass - 14 * card.s],
      [B.picks[3], pass + 24 * card.s],
      [B.button, btn.x + 118 * card.s],
      [B.through + 40, btn.x + 124 * card.s],
    ]),
    y: spline(t, [
      [B.hand, row(0) + (v ? 330 : 600)],
      [B.picks[0] - 3, row(0) + 3],
      [B.picks[0], row(0) + 5],
      [B.picks[1], row(1) + 5],
      [B.picks[2], row(2) + 5],
      [B.picks[3], row(3) + 5],
      [B.button, btn.y + 14 * card.s],
      [B.through + 40, btn.y + 18 * card.s],
    ]),
  });
  const h = hand(f);
  const drag = hand(f + 1).x - hand(f - 1).x;
  // How much it is on each role: near its line, and past the right end of its row.
  const inside = cl((card.x + (card.w / 2 - 40) * card.s - h.x) / 50);
  const over = B.picks.map((at, i) => (f < at - 16 ? 0 : inside * ease(1 - Math.abs(h.y - row(i)) / (62 * card.s), 0, 0.5)));

  // The whole team first. Up close the camera glides down the list in one slow line while the roles light up, and on to the button.
  const leaning = ramp(f, B.lean, 60);
  const thru = ramp(f, B.through, THROUGH);
  const glide = ease(f, T.team - 20, B.picks[3] + 14, EZ.inOut);
  const tight = zoom(v ? 1.76 : 1.7, v ? 1.95 : 2.3, leaning) * creep(f, T.team, B.through, 0.035);
  const cam: Rig = close
    ? {
        x: card.x,
        y: lerp(v ? lerp(card.y + 48, card.y + 96, glide) : lerp(card.y - 88, card.y - 52, glide), btn.y, leaning),
        z: tight * zoom(1, 2.1, thru),
        rot: 0,
      }
    : { x: W / 2, y: H / 2, z: creep(f, T.turn - 20, T.team + 20, 0.03), rot: 0 };

  // The field keeps its distance: it moves half as much, and goes soft up close.
  const pz = (1.09 + 0.4 * (cam.z - 1)) * (1 + 0.24 * (1 - go));
  const veil = 1 - ease(f, T.turn - 11, T.turn + 9);
  const rise = land(f, B.card, 52);

  const press = click(f, B.click);
  const lit = Math.max(0.35 * ease(f, B.button - 12, B.button + 4), ease(f, B.click, B.click + 10, EZ.out));

  // The pressed button comes loose and opens: the next scene is inside.
  const fh = btn.h * tight * press;
  const face: Box = { ...seen(btn, cam, W, H), w: btn.w * tight * press, h: fh, r: fh / 2 };
  const door = mixBox(face, { x: W / 2, y: H / 2, w: W * 1.07, h: H * 1.07, r: 96 }, thru);
  const loose = thru > 0;

  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      {go > 0 && (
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
          {!close &&
            (v ? (
              <Put x={cx} y={446}>
                {/* A little later here: the logo comes past first. */}
                <Words f={f} at={B.words.map((t) => t + 5)} every={4} lines={[["One", "team."], ["Four", "disciplines."]]} color={K.ink} fresh={K.blue} style={{ ...TYPE.hero, fontSize: 92 }} />
              </Put>
            ) : (
              <Put x={150} y={594} ax={0}>
                <Words f={f} at={B.words} every={4} lines={[["One", "team."], ["Four"], ["disciplines."]]} align="left" color={K.ink} fresh={K.blue} style={{ ...TYPE.hero, fontSize: 122 }} />
              </Put>
            ))}
          {f >= B.card && (
            <Put x={card.x} y={card.y + (1 - rise) * H * 0.56} s={card.s}>
              <TeamCard
                age={f - B.card + EARLY}
                w={card.w}
                over={over}
                checksAt={B.picks.map((at, i) => at - (i ? 8 : 0) - B.card + EARLY)}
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
          <GlowField
            blobs={[
              { x: cx + (v ? -160 : -330), y: mid + 60, r: v ? 620 : 760, c: C.blue, o: 0.42 },
              { x: cx + (v ? 190 : 360), y: mid - 50, r: v ? 560 : 700, c: C.lavender, o: 0.42 },
            ]}
          />
        </AbsoluteFill>
      )}
      {!close && (
        <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2}>
          <Put x={logo.x} y={logo.y} s={logo.s}>
            <Logo h={LH} />
          </Put>
        </Look>
      )}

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
            <GlassLabel size={31 * card.s * tight * press * zoom(1, 1.3, thru)} o={1 - ease(thru, 0.03, 0.3, (t) => t)}>
              Start a project
            </GlassLabel>
          </div>
        </>
      )}
      <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2}>
        <Pointer
          x={h.x}
          y={h.y}
          s={(close ? 1.9 / tight : 1.5) * lerp(1, 0.88, (1 - press) / 0.08)}
          rot={-6 + cl(drag * 0.5, -10, 10)}
          o={f >= B.hand ? 1 - ease(thru, 0.02, 0.2, (t) => t) : 0}
        />
      </Look>
    </AbsoluteFill>
  );
};
