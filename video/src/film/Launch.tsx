import React from "react";
import { AbsoluteFill } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { CheckDot, glass, SitePage, Toast } from "../design/story/ui";
import { K, Tone, TONES, TYPE } from "../design/tokens";
import { CAM, cl, ease, EZ, GLIDE, lerp, Pop, Put, Shot, Smear, sp, speed, wave, Words } from "./kit";
import { FILM } from "./photos";
import { Rocket, Smoke, Spot } from "./Rocket";
import { T } from "./time";
import { FilmTracker } from "./Tracker";

/** The scene's beats. The rocket fires just before the cut, the camera goes after it. */
const B = {
  site: T.launch + 2,
  tracker: T.launch + 28,
  step: T.launch + 40,
  toast: T.launch + 58,
  rocket: T.launch + 90,
  crouch: T.launch + 124,
  fire: T.launch + 148,
  up: T.launch + 151,
  cruise: T.clouds + 42,
  title: T.clouds + 32,
  pills: T.clouds + 66,
  exit: T.end - 42,
  leave: T.end - 34,
};
/** Frame at which space starts to show above the clouds. */
export const CLOUDS_PART = B.leave - 4;
export const CLOUDS_GONE = B.leave + 72;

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
 * lets the underside down into view, so it drifts in instead of cutting in.
 */
const Bank: React.FC<{ W: number; k: number; gap: number; hang: number }> = ({ W, k, gap, hang }) => {
  const top = -70 * k - gap;
  const under = Math.round((W / k) * 0.0062);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top, width: W, height: 1 - top, background: "#fbf3f6" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 150 * k, opacity: hang, background: "linear-gradient(180deg, #fbf3f6 0%, rgba(251,243,246,0.8) 30%, rgba(251,243,246,0) 100%)" }} />
      <AbsoluteFill style={{ transform: `translateY(${(hang - 1) * 300 * k}px)` }}>
        {Array.from({ length: under }, (_, i) => (
          <Puff key={i} i={i} x={((i + 0.5 + 0.5 * (((i * 0.618034) % 1) - 0.5)) / under) * W} y={(((i * 0.7548) % 1) * 90 - 20) * k} r={(170 + ((i * 0.57) % 1) * 130) * k} />
        ))}
      </AbsoluteFill>
      {Array.from({ length: 14 }, (_, i) => (
        <Puff key={i} i={i} x={((i * 0.381966) % 1) * W * 1.1 - W * 0.05} y={top + (((i * 0.7548) % 1) * 170 - 50) * k} r={(260 + ((i * 0.57) % 1) * 170) * k} />
      ))}
    </>
  );
};

/**
 * The site goes live on a real laptop, and the rocket takes the camera with it:
 * up through the cloud into open sky, and on towards space.
 */
export const Launch: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const climb = (t: number) => H * ease(t, B.up, B.cruise + 2, GLIDE);
  const away = (t: number) => H * 1.2 * ease(t, B.leave, CLOUDS_GONE, GLIDE);
  const fall = (t: number) => climb(t) + away(t);
  const A = fall(f);
  const quake = f < B.fire ? 0 : 5 * Math.exp(-(f - B.fire) / 9) * Math.sin((f - B.fire) * 1.9);

  // Rocket: hover, crouch, fire, let the camera catch up, cruise, go.
  const size = v ? 172 : 196;
  const r0: Spot = v ? { x: 868, y: 560 } : { x: 1560, y: 250 };
  const r1: Spot = v ? { x: 790, y: 1120 } : { x: 1590, y: 690 };
  const at = (t: number): Spot => {
    const down = ease(t, B.crouch, B.fire - 3) * (1 - ease(t, B.fire - 1, B.fire + 5, EZ.out)) * 40;
    const shoot = ease(t, B.fire - 1, B.fire + 18, EZ.out);
    const settle = ease(t, B.up + 3, B.cruise + 6, GLIDE); // never faster than the sky: it keeps climbing
    const go = Math.pow(cl((t - B.exit) / 30), 3);
    const bob = ease(t, B.cruise, B.cruise + 20);
    return {
      x: lerp(r0.x + (v ? 60 : 110) * shoot, r1.x, settle) - down + go * 1250 + wave(t, 96, 9 * bob) + wave(t, 90, 3 * (1 - shoot)),
      y: lerp(r0.y - (v ? 260 : 190) * shoot, r1.y, settle) + down - go * 1500 - wave(t, 74, 12 * bob) + wave(t, 90, 5 * (1 - shoot)),
    };
  };
  const wind = (t: number) => 1.6 * Math.min(t, B.fire) + 7.5 * Math.max(0, t - B.fire);
  const air = (t: number): Spot => ({ x: -wind(t), y: wind(t) + fall(t) });
  const r = at(f);
  const born = f < B.rocket ? 0 : sp(f, B.rocket, 9.5, 170, 0.8);
  const coil = ease(f, B.crouch, B.fire - 3) * (1 - ease(f, B.fire - 1, B.fire + 4, EZ.out));
  const fly = f < B.fire ? 0 : Math.exp(-(f - B.fire) / 11);
  const burn = lerp(lerp(0.16, 0.42, coil), 1, ease(f, B.fire - 2, B.fire + 3)) - 0.35 * ease(f, B.cruise, B.cruise + 24) + 0.35 * ease(f, B.exit - 4, B.exit + 6);

  const step = 2 + ease(f, B.step, B.step + 34, CAM);
  const push = 1.01 + 0.04 * ease(f, T.launch - 30, B.up + 10, (t) => t);
  const fade = ease(f, B.leave - 4, B.leave + 28) * H * 0.5;
  const skyUp = away(f) * 1.25;
  const skyO = 1 - ease(f, B.leave + 4, B.leave + 21);

  return (
    <AbsoluteFill>
      <Smear by={speed(fall, f) * 0.28}>
        {f < B.cruise + 4 && (
          <AbsoluteFill style={{ transform: `translate(${quake * 0.6}px, ${A * 1.14 + quake}px)` }}>
            <Shot photo={v ? FILM.laptop.vert : FILM.laptop.land} fit={v ? 1.15 : 1} focus={[0.5, 0.75]} base={800} layer={2} z={push} at={[cx, H * (v ? 0.56 : 0.5)]} screen={<SitePage age={f - B.site} />} />
          </AbsoluteFill>
        )}
        {f >= B.up && (
          <AbsoluteFill
            style={{
              transform: `translateY(${A - H}px)`,
              // Hidden above the frame at first; later its spare edge closes the seam.
              clipPath: `inset(-20% -10% ${-7 * ease(f, B.up + 12, B.up + 26)}% -10%)`,
              maskImage: fade > 1 ? `linear-gradient(180deg, transparent 0px, rgba(0,0,0,0.35) ${fade * 0.45}px, #000 ${fade}px)` : undefined,
            }}
          >
            <Shot photo={v ? FILM.clouds.vert : FILM.clouds.land} z={1.14 - 0.1 * ease(f, B.up, B.leave + 30, (t) => EZ.out(t))} at={[cx, H * 0.5]} />
          </AbsoluteFill>
        )}
        {f >= B.up - 8 && f < B.cruise + 4 && (
          <AbsoluteFill style={{ transform: `translateY(${A * 1.14 + quake}px)`, opacity: 1 - ease(f, B.up + 42, B.cruise + 3) }}>
            <Bank W={W} k={v ? 1.1 : 1} gap={A * 0.14} hang={ease(f, B.up - 8, B.up + 15)} />
          </AbsoluteFill>
        )}
      {/* On the desk: where we are, and what just happened. */}
      {f < B.cruise && (
        <AbsoluteFill style={{ transform: `translateY(${climb(f) * 1.3 + quake}px)` }}>
          <Pop f={f} at={B.tracker} x={cx} y={v ? 322 : 96} from={0.5} dy={-80} damping={12} drift={0}>
            <FilmTracker p={step} compact={v} />
          </Pop>
          <Pop f={f} at={B.toast} x={330} y={v ? 470 : 330} rot={-3} dy={60} from={0.5} damping={10.5}>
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
        </AbsoluteFill>
      )}
      </Smear>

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
        <AbsoluteFill style={{ transform: `translateY(${skyUp + 10 - 20 * ease(f, B.title, B.leave, (t) => t)}px)`, opacity: skyO }}>
          <Put x={cx} y={v ? 556 : 322}>
            <Words
              f={f}
              at={v ? [B.title, B.title + 8, B.title + 24] : [B.title, B.title + 24]}
              every={6}
              lines={v ? [["Everything"], ["you", "need."], ["One", "team."]] : [["Everything", "you", "need."], ["One", "team."]]}
              color="#ffffff"
              fresh="#ffc98a"
              style={{ ...TYPE.hero, fontSize: v ? 134 : 138, textShadow: "0 6px 50px rgba(10,30,110,0.45)" }}
            />
          </Put>
          <Put x={cx} y={v ? 878 : 536}>
            <div style={{ display: "grid", gridTemplateColumns: v ? "auto auto" : "auto auto auto auto", gap: v ? 20 : 22 }}>
              {WORK.map((w, i) => {
                const t = B.pills + i * 9;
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
                      transform: `translateY(${(1 - p) * 60 + wave(f, 200, 3, i * 0.21)}px) scale(${lerp(0.4, 1, p)})`,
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
