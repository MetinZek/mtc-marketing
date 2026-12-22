import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { CheckDot, glass, SitePage, Toast } from "../design/story/ui";
import { K, Tone, TONES, TYPE } from "../design/tokens";
import { ascent } from "./End";
import { cl, creep, ease, EZ, land, lerp, Look, Pop, Put, ramp, Rig, rig, seen, Shot, sp, span, wave, Words } from "./kit";
import { FILM } from "./photos";
import { Rocket, Smoke, Spot, TAIL } from "./Rocket";
import { slide } from "./Slide";
import { T } from "./time";
import { FilmTracker } from "./Tracker";

/** The scene's beats. The site has the frame to itself first. Then the rocket fires, and the camera rushes after it, quickest on the cut to the clouds. */
const B = {
  site: T.launch + 2,
  tracker: T.launch + 18,
  step: T.launch + 44,
  near: T.launch + 54,
  toast: T.launch + 58,
  rocket: T.launch + 94,
  crouch: T.launch + 120,
  fire: T.launch + 142,
  title: T.clouds + 8,
  pills: T.clouds + 38,
  exit: T.end - 27,
};
const CLIMB = 96;
const [UP, ALOFT] = span(T.clouds, CLIMB);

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
 * The site goes live on a real laptop, and the rocket takes the camera with it: straight
 * up, through the cloud into open sky, and on towards space.
 */
export const Launch: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const rising = ramp(f, T.clouds, CLIMB);
  const leaving = ascent(f);
  // Between the two moves it goes on climbing, slowly.
  const climb = (t: number) => H * (ramp(t, T.clouds, CLIMB) + 0.05 * ease(t, T.clouds + 14, T.end, EZ.inOut));
  const leave = (t: number) => H * 1.2 * ascent(t);
  const A = climb(f) + leave(f);

  // The camera in the room: it leans in on the site.
  const inRoom = (t: number): Rig => {
    const base = rig(t, { x: cx, y: H / 2, z: 1.045 }, [{ at: B.near, d: 76, y: H * (v ? 0.52 : 0.485), z: v ? 1.13 : 1.16 }]);
    return { ...base, z: base.z * creep(t, T.launch - 20, T.clouds, 0.035) };
  };
  const room = inRoom(f);
  const near = room.z / 1.045;

  // The rocket hovers over the desk in front of the laptop, crouches and fires. In the frame, too, it only ever goes up:
  // the camera catches it where it stays through the clouds, and in the end it is off before us.
  const size = v ? 228 : 184;
  const desk = (t: number) => seen({ x: cx, y: H * (v ? 0.795 : 0.9) }, inRoom(t), W, H).y;
  const berth = v ? 1226 : 820;
  const lift = (t: number) => ease(t, B.fire - 1, B.fire + 50, Easing.bezier(0.5, 0, 0.3, 1));
  const at = (t: number): Spot => {
    const down = 24 * ease(t, B.crouch, B.fire - 3) * (1 - ease(t, B.fire - 1, B.fire + 5, EZ.out));
    const hover = desk(t) - size * (TAIL + 0.06) + down + wave(t - B.rocket, 70, 5) * (1 - ease(t, B.crouch - 10, B.crouch));
    const on = 34 * ease(t, T.clouds + 24, T.end, EZ.inOut); // it cruises, a little ahead of the camera
    const go = 1900 * Math.pow(cl((t - B.exit) / 30), 3);
    return { x: cx, y: lerp(hover, berth, lift(t)) - on - go };
  };
  // The smoke stays where it was let out: over the desk first, then in the wind above the roof.
  const wind = (t: number) => {
    const u = cl((t - T.clouds + 24) / 30);
    return 16 * (15 * u * u + Math.max(0, t - T.clouds - 6));
  };
  const air = (t: number) => 1.14 * climb(t) + wind(t) + leave(t);
  const r = at(f);
  const born = f < B.rocket ? 0 : sp(f, B.rocket, 9.5, 170, 0.8);
  const coil = ease(f, B.crouch, B.fire - 3) * (1 - ease(f, B.fire - 1, B.fire + 4, EZ.out));
  const fly = f < B.fire ? 0 : Math.exp(-(f - B.fire) / 11);
  const burn = lerp(lerp(0.16, 0.42, coil), 1, ease(f, B.fire - 2, B.fire + 3)) - 0.35 * ease(f, T.clouds + 30, T.clouds + 54) + 0.35 * ease(f, B.exit - 4, B.exit + 6);
  // What it does to the desk: a soft shadow under it, and the light of its flame.
  const off = cl((desk(f) - size * TAIL - r.y) / (size * 1.6));

  const step = 2 + ramp(f, B.step, 60);
  // The sky's photo is a little larger than the frame: `over` is how far it reaches above it. From that edge down it thins out into space.
  const skyZ = 1.2 - 0.1 * ease(f, UP, T.end, EZ.inOut);
  const over = ((skyZ - 1) / 2) * H;
  const fade = ease(leaving, 0.004, 0.16, (t) => t) * H * 0.5;
  const skyUp = H * 1.5 * leaving;
  const skyO = 1 - ease(leaving, 0.03, 0.24, (t) => t);

  return (
    <AbsoluteFill>
        {f < ALOFT && (
          <AbsoluteFill style={{ transform: `translateY(${A * 1.14}px)` }}>
            <Shot photo={v ? FILM.laptop.vert : FILM.laptop.land} fit={v ? 1.15 : 1} focus={[0.5, 0.75]} base={800} layer={2} bleed={slide(f) < 1} z={room.z} at={[cx, H / 2]} look={[room.x, room.y]} screen={<SitePage age={f - B.site} />} />
          </AbsoluteFill>
        )}
        {f >= UP && (
          // The clip hides it above the frame at first; later its spare edge closes the seam.
          <AbsoluteFill style={{ transform: `translateY(${A - H}px)`, clipPath: `inset(-20% -10% ${-7 * ease(rising, 0.04, 0.3, (t) => t) - 3 * ease(rising, 0.7, 0.88, (t) => t)}% -10%)` }}>
            <div style={{ position: "absolute", left: 0, top: -over, width: W, height: H * 1.1 + over, maskImage: fade > 1 ? `linear-gradient(180deg, transparent 0px, rgba(0,0,0,0.35) ${fade * 0.45}px, #000 ${fade}px)` : undefined }}>
              <div style={{ position: "absolute", left: 0, top: over, width: W, height: H }}>
                <Shot photo={v ? FILM.clouds.vert : FILM.clouds.land} z={skyZ} at={[cx, H * 0.5]} />
              </div>
            </div>
          </AbsoluteFill>
        )}
        {f >= UP && f < ALOFT && (
          <AbsoluteFill style={{ transform: `translateY(${A * 1.14}px)`, opacity: 1 - ease(rising, 0.9, 0.99, (t) => t) }}>
            <Bank W={W} k={v ? 1.1 : 1} gap={A * 0.14} hang={ease(f, UP, UP + 28)} />
          </AbsoluteFill>
        )}
      {/* On the desk: where we are, and what just happened. */}
      {f < T.clouds + 30 && (
        <AbsoluteFill style={{ transform: `translateY(${A * 1.3}px)` }}>
          <Pop f={f} at={B.tracker} x={cx} y={v ? 322 : 92} from={0.8} dy={-60} damping={14}>
            <FilmTracker p={step} compact={v} />
          </Pop>
          <Look x={cx + (room.x - cx) * 1.2} y={H / 2 + (room.y - H / 2) * 1.2} z={near} ax={cx} ay={H / 2}>
            <Pop f={f} at={B.toast} x={v ? 350 : 370} y={v ? 548 : 340} dy={90} from={0.8} damping={14}>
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

      {/* Above the clouds: the promise, and the four things it covers. */}
      {f >= B.title - 2 && skyO > 0 && (
        <AbsoluteFill style={{ transformOrigin: `${cx}px ${H * 0.4}px`, transform: `translateY(${skyUp.toFixed(3)}px) scale(${creep(f, B.title, T.end + 10, 0.045).toFixed(5)})`, opacity: skyO }}>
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
                const t = B.pills + i * 5;
                const c = f < t + 7 ? 0 : sp(f, t + 7, 11, 200, 0.7);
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
                      transform: `translateY(${((1 - land(f, t, 40)) * 46).toFixed(3)}px)`,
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

      {born > 0 && f < T.clouds + 10 && (
        <div style={{ position: "absolute", left: cx, top: desk(f), width: 0, height: 0, transform: `translateY(${A * 1.14}px)` }}>
          <div style={{ position: "absolute", left: -size * 0.62, top: -size * 0.13, width: size * 1.24, height: size * 0.26, background: "radial-gradient(closest-side, rgba(52,22,4,0.62), rgba(52,22,4,0))", opacity: born * (1 - off), transform: `scale(${born * (1 + 0.5 * off)})` }} />
          <div style={{ position: "absolute", left: -size * 1.7, top: -size * 0.5, width: size * 3.4, height: size, background: "radial-gradient(closest-side, rgba(255,190,110,0.9), rgba(255,140,70,0.35) 45%, rgba(255,120,60,0))", mixBlendMode: "screen", opacity: cl(burn - 0.1) * (1 - 0.7 * off) }} />
        </div>
      )}
      {f >= B.fire - 6 && (
        // It leaves its smoke behind with the clouds.
        <AbsoluteFill style={{ opacity: 1 - ease(f, T.end - 10, T.end + 2, (t) => t) }}>
          <Smoke f={f} from={B.fire - 6} lit={B.fire} size={size} at={at} air={air} />
        </AbsoluteFill>
      )}
      {born > 0 && r.y > -size && <Rocket f={f} x={r.x} y={r.y} size={size * born} burn={burn} long={1 - 0.14 * coil + 0.2 * fly} wide={1 + 0.12 * coil - 0.12 * fly} />}
    </AbsoluteFill>
  );
};
