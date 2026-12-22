import React from "react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { CheckDot, glass, SitePage, Toast } from "../design/story/ui";
import { K, Tone, TONES, TYPE } from "../design/tokens";
import { bend, cl, creep, ease, EZ, float, lerp, Look, Pop, Put, ramp, rig, Shot, sp, span, wave, Words } from "./kit";
import { FILM } from "./photos";
import { Rocket, Smoke, Spot } from "./Rocket";
import { T } from "./time";
import { FilmTracker } from "./Tracker";

/** The scene's beats. The rocket fires, and the camera rushes after it: quickest on the cut to the clouds, and again on the way to space. */
const B = {
  site: T.launch - 8,
  tracker: T.launch + 12,
  step: T.launch + 40,
  toast: T.launch + 36,
  near: T.launch + 54,
  rocket: T.launch + 58,
  crouch: T.launch + 90,
  fire: T.launch + 114,
  title: T.clouds + 10,
  pills: T.clouds + 44,
  exit: T.end - 36,
};
const CLIMB = 100;
const LEAVE = 110;
const [UP, ALOFT] = span(T.clouds, CLIMB);
/** Frame at which space starts to show above the clouds, and the last one with a cloud in it. */
export const CLOUDS_PART = span(T.end, LEAVE)[0];
export const CLOUDS_GONE = span(T.end, LEAVE)[1];

const WORK: { t: string; tone: Tone }[] = [
  { t: "Brand", tone: "red" },
  { t: "Website", tone: "blue" },
  { t: "Social", tone: "green" },
  { t: "Video", tone: "amber" },
];

/** One soft puff of cloud, centred on (x, y). */
const Puff: React.FC<{ x: number; y: number; r: number; i: number }> = ({ x, y, r, i }) => {
  const c = ["255,255,255", "255,238,230", "240,232,255"][i % 3];
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r * 0.66,
        width: r * 2,
        height: r * 1.32,
        background: `radial-gradient(closest-side, rgba(${c},1) 0%, rgba(${c},0.94) 42%, rgba(${c},0.45) 71%, rgba(${c},0) 100%)`,
      }}
    />
  );
};

/**
 * Soft cloud between the room and the sky, so the climb has no seam. y = 0 is
 * the top edge of the room, `gap` how far above it the sky ends. `hang` (0–1)
 * lets it down into view, so it drifts in instead of cutting in.
 */
const Bank: React.FC<{ W: number; k: number; gap: number; hang: number }> = ({ W, k, gap, hang }) => {
  const top = -70 * k - gap;
  const under = Math.round((W / k) * 0.0062);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top, width: W, height: hang - top, background: "#fbf3f6" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 150 * k, opacity: hang, background: "linear-gradient(180deg, #fbf3f6 0%, rgba(251,243,246,0.8) 30%, rgba(251,243,246,0) 100%)" }} />
      <AbsoluteFill style={{ transform: `translateY(${(hang - 1) * 300 * k}px)` }}>
        {Array.from({ length: under }, (_, i) => (
          <Puff key={i} i={i} x={((i + 0.5 + 0.5 * (((i * 0.618034) % 1) - 0.5)) / under) * W} y={(((i * 0.7548) % 1) * 90 - 20) * k} r={(170 + ((i * 0.57) % 1) * 130) * k} />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateY(${(hang - 1) * 400 * k}px)` }}>
        {Array.from({ length: 14 }, (_, i) => (
          <Puff key={i} i={i} x={((i * 0.381966) % 1) * W * 1.1 - W * 0.05} y={top + (((i * 0.7548) % 1) * 170 - 50) * k} r={(260 + ((i * 0.57) % 1) * 170) * k} />
        ))}
      </AbsoluteFill>
    </>
  );
};

/**
 * The site goes live on a real laptop, and the rocket takes the camera with it:
 * up through the cloud into open sky, and on towards space.
 */
export const Launch: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const rising = ramp(f, T.clouds, CLIMB);
  const leaving = ramp(f, T.end, LEAVE);
  // Between the two rushes it goes on climbing, slowly.
  const fall = (t: number) => H * (ramp(t, T.clouds, CLIMB) + 1.2 * ramp(t, T.end, LEAVE)) + H * 0.05 * ease(t, T.clouds + 14, T.end, EZ.inOut);
  const A = fall(f);
  const sway = W * (0.026 * Math.sin(Math.PI * rising) - 0.022 * Math.sin(Math.PI * leaving));
  // The rocket pushes off: the desk gives way once, on a small round path, and comes back. No rattle.
  const give = (t: number) => (t < B.fire ? 0 : 9 * Math.exp(-(t - B.fire) / 10) * Math.sin((t - B.fire) * 0.3));
  const [giveX, giveY] = [0.4 * give(f - 3), give(f)];

  // Rocket: hover, crouch, fire, let the camera catch up, cruise, go.
  const size = v ? 172 : 196;
  const r0: Spot = v ? { x: 868, y: 560 } : { x: 1560, y: 250 };
  const r1: Spot = v ? { x: 790, y: 1120 } : { x: 1590, y: 690 };
  const at = (t: number): Spot => {
    const down = ease(t, B.crouch, B.fire - 3) * (1 - ease(t, B.fire - 1, B.fire + 5, EZ.out)) * 44;
    const shoot = ease(t, B.fire - 1, B.fire + 18, EZ.out);
    const settle = ramp(t, T.clouds + 4, CLIMB + 6); // never faster than the sky: it keeps climbing
    const go = Math.pow(cl((t - B.exit) / 30), 3);
    const bob = ease(t, T.clouds + 26, T.clouds + 60);
    const p = bend({ x: r0.x + (v ? 60 : 110) * shoot, y: r0.y - (v ? 260 : 190) * shoot }, r1, settle, v ? 0.26 : 0.3);
    return {
      x: p.x - down + go * 1350 + wave(t, 96, 10 * bob) + wave(t, 90, 4 * (1 - shoot)),
      y: p.y + down - go * (1500 + 260 * go) - wave(t, 74, 13 * bob) + wave(t, 90, 6 * (1 - shoot)),
    };
  };
  const wind = (t: number) => 1.6 * Math.min(t, B.fire) + 7.5 * Math.max(0, t - B.fire);
  const air = (t: number): Spot => ({ x: -wind(t), y: wind(t) + fall(t) });
  const r = at(f);
  const born = f < B.rocket ? 0 : sp(f, B.rocket, 9.5, 170, 0.8);
  const coil = ease(f, B.crouch, B.fire - 3) * (1 - ease(f, B.fire - 1, B.fire + 4, EZ.out));
  const fly = f < B.fire ? 0 : Math.exp(-(f - B.fire) / 11);
  const burn = lerp(lerp(0.16, 0.42, coil), 1, ease(f, B.fire - 2, B.fire + 3)) - 0.35 * ease(f, T.clouds + 30, T.clouds + 54) + 0.35 * ease(f, B.exit - 4, B.exit + 6);

  const step = 2 + ramp(f, B.step, 60);
  const base = rig(f, { x: cx, y: H / 2, z: 1.045 }, [{ at: B.near, d: 92, y: H * (v ? 0.52 : 0.485), z: v ? 1.12 : 1.15, swing: [34, -22], roll: 0.7 }]);
  const room = float({ ...base, z: base.z * creep(f, T.launch - 20, T.clouds, 0.035) }, f, W, 0.8);
  const near = room.z / 1.045;
  // The sky's photo is a little larger than the frame: `over` is how far it reaches above it. From that edge down it thins out into space.
  const skyZ = 1.2 - 0.1 * ease(f, UP, T.end, EZ.inOut);
  const over = ((skyZ - 1) / 2) * H;
  const fade = ease(leaving, 0.004, 0.16, (t) => t) * H * 0.5;
  const skyUp = H * 1.5 * leaving;
  const skyO = 1 - ease(leaving, 0.03, 0.24, (t) => t);

  return (
    <AbsoluteFill>
        {f < ALOFT && (
          <AbsoluteFill style={{ transform: `translate(${sway + giveX}px, ${A * 1.14 + giveY}px)` }}>
            <Shot photo={v ? FILM.laptop.vert : FILM.laptop.land} fit={v ? 1.15 : 1} focus={[0.5, 0.75]} base={800} layer={2} z={room.z * (1 + 0.06 * Math.sin(Math.PI * rising))} rot={room.rot} at={[cx, H / 2]} look={[room.x, room.y]} screen={<SitePage age={f - B.site} />} />
          </AbsoluteFill>
        )}
        {f >= UP && (
          // The clip hides it above the frame at first; later its spare edge closes the seam.
          <AbsoluteFill style={{ transform: `translateY(${A - H}px)`, clipPath: `inset(-20% -10% ${-7 * ease(rising, 0.04, 0.3, (t) => t)}% -10%)` }}>
            <div style={{ position: "absolute", left: 0, top: -over, width: W, height: H * 1.1 + over, maskImage: fade > 1 ? `linear-gradient(180deg, transparent 0px, rgba(0,0,0,0.35) ${fade * 0.45}px, #000 ${fade}px)` : undefined }}>
              <div style={{ position: "absolute", left: 0, top: over, width: W, height: H }}>
                <Shot photo={v ? FILM.clouds.vert : FILM.clouds.land} z={skyZ} at={[cx, H * 0.5]} move={[sway + wave(f, 380, 14), 0]} />
              </div>
            </div>
          </AbsoluteFill>
        )}
        {f >= UP && f < ALOFT && (
          <AbsoluteFill style={{ transform: `translate(${sway + giveX}px, ${A * 1.14 + giveY}px)`, opacity: 1 - ease(rising, 0.88, 0.99, (t) => t) }}>
            <Bank W={W} k={v ? 1.1 : 1} gap={A * 0.14} hang={ease(f, UP, UP + 28)} />
          </AbsoluteFill>
        )}
      {/* On the desk: where we are, and what just happened. */}
      {f < T.clouds + 30 && (
        <AbsoluteFill style={{ transform: `translate(${sway * 1.2 + giveX}px, ${A * 1.3 + giveY}px)` }}>
          <Pop f={f} at={B.tracker} x={cx} y={v ? 322 : 92} from={0.6} dx={-60} dy={-80} spin={-6} damping={11} drift={1.5}>
            <FilmTracker p={step} compact={v} />
          </Pop>
          <Look x={cx + (room.x - cx) * 1.2} y={H / 2 + (room.y - H / 2) * 1.2} z={near} ax={cx} ay={H / 2} rot={room.rot}>
            <Pop f={f} at={B.toast} x={v ? 350 : 370} y={v ? 548 : 340} rot={-3} dx={-160} dy={110} spin={-14} from={0.5} damping={10} drift={5}>
              <Toast w={390}>
                <div style={{ transform: `rotate(${wave(f - B.toast, 22, 12) * (1 - ease(f, B.toast + 20, B.toast + 44))}deg)` }}>
                  <EmojiSticker name="party-popper" size={56} edge={0} />
                </div>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>You’re live!</div>
                  <div style={{ fontSize: 17, fontWeight: 500, color: K.muted, marginTop: 2 }}>Your new site is out in the world.</div>
                </div>
              </Toast>
            </Pop>
          </Look>
        </AbsoluteFill>
      )}

      {f >= B.fire - 6 && <Smoke f={f} from={B.fire - 6} lit={B.fire} size={size} at={at} air={air} />}
      {born > 0 && r.y > -size * 2 && (
        <Rocket
          f={f}
          x={r.x}
          y={r.y}
          size={size * born}
          burn={burn}
          rot={(1 - born) * -50 + wave(f, 11, 1.6 * coil) + wave(f, 130, 2.5)}
          sx={1 - 0.14 * coil + 0.2 * fly}
          sy={1 + 0.12 * coil - 0.12 * fly}
        />
      )}

      {/* Above the clouds: the promise, and the four things it covers. */}
      {f >= B.title - 2 && skyO > 0 && (
        <AbsoluteFill style={{ transformOrigin: `${cx}px ${H * 0.4}px`, transform: `translate(${(sway * 1.3 + wave(f, 360, 6)).toFixed(3)}px, ${(skyUp + 14 - 30 * ease(f, B.title, T.end, EZ.inOut)).toFixed(3)}px) scale(${creep(f, B.title, T.end + 10, 0.045).toFixed(5)}) rotate(${(3 * Math.sin(Math.PI * leaving) + wave(f, 430, 0.3)).toFixed(4)}deg)`, opacity: skyO }}>
          <Put x={cx} y={v ? 556 : 322}>
            <Words
              f={f}
              at={v ? [B.title, B.title + 6, B.title + 20] : [B.title, B.title + 20]}
              every={5}
              lines={v ? [["Everything"], ["you", "need."], ["One", "team."]] : [["Everything", "you", "need."], ["One", "team."]]}
              color="#ffffff"
              fresh="#ffc98a"
              style={{ ...TYPE.hero, fontSize: v ? 134 : 138, textShadow: "0 6px 50px rgba(10,30,110,0.45)" }}
            />
          </Put>
          <Put x={cx} y={v ? 878 : 536}>
            <div style={{ display: "grid", gridTemplateColumns: v ? "auto auto" : "auto auto auto auto", gap: v ? 20 : 22 }}>
              {WORK.map((w, i) => {
                const t = B.pills + i * 7;
                const p = f < t ? 0 : sp(f, t, 9.5, 180, 0.8);
                const c = f < t + 7 ? 0 : sp(f, t + 7, 8.5, 200, 0.7);
                return (
                  <div
                    key={w.t}
                    style={{
                      ...glass,
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      height: v ? 78 : 72,
                      padding: `0 ${v ? 32 : 30}px 0 16px`,
                      borderRadius: 40,
                      fontSize: v ? 32 : 29,
                      fontWeight: 700,
                      letterSpacing: "-0.025em",
                      opacity: ease(f, t, t + 5, EZ.out),
                      transform: `translate(${(1 - p) * (i % 2 ? 46 : -46)}px, ${(1 - p) * 70 + wave(f, 200, 4, i * 0.21)}px) rotate(${((1 - p) * (i % 2 ? 14 : -14)).toFixed(3)}deg) scale(${lerp(0.4, 1, p)})`,
                      willChange: "transform",
                    }}
                  >
                    <div style={{ width: 44, height: 44, borderRadius: 22, background: K.mistDeep }}>
                      <div style={{ transform: `scale(${c})` }}>
                        <CheckDot size={44} color={TONES[w.tone].solid} />
                      </div>
                    </div>
                    {w.t}
                  </div>
                );
              })}
            </div>
          </Put>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
