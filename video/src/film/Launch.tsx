import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { EmojiSticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { SitePage, Toast } from "../design/story/ui";
import { K, TYPE } from "../design/tokens";
import { ascent, CLOUDS_GONE } from "./End";
import { cl, creep, ease, EZ, land, lerp, Look, Pop, Put, ramp, Rig, rig, Shot, soft, sp, span, wave, Words } from "./kit";
import { FILM } from "./photos";
import { ahead, Rocket, Smoke, Spot } from "./Rocket";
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
  turn: T.end - 70,
  exit: T.end - 27,
};
const CLIMB = 96;
const [UP, ALOFT] = span(T.clouds, CLIMB);
/** Over how many pixels the room and the sky fade into the cloud between them. */
const EDGE = 250;
/** Each photo stops a hair before its fade does: along that very edge Chrome lets a line of it through. */
const SHORT = `${2 - EDGE}px`;
const CLOUD = "#fbf3f6";

/** Over how many frames the rocket turns its nose up. */
const TURN = 50;
/** How fast the air goes by above the roof, in pixels a frame. */
const WIND = 16.3;
/**
 * The line the rocket flies in on, and the camera with it: `tilt` is how far it leans over to
 * the right, in degrees, and `way` how far it is from the room to the sky, in pixels.
 */
const line = (tilt: number, way: number) => {
  /** Before we leave for space it turns its nose up, and from then on up is where it goes. */
  const lean = (t: number) => tilt * (1 - ease(t, B.turn, B.turn + TURN, Easing.bezier(0.5, 0, 0.2, 1)));
  /** How far the air has carried the smoke by frame `t`, always away from the nose. Summed up once, in quarters of a frame. */
  const from = T.clouds - 24;
  const sum: Spot[] = [{ x: 0, y: 0 }];
  for (let t = from + 0.125; t < CLOUDS_GONE; t += 0.25) sum.push(ahead(sum[sum.length - 1], (-WIND * cl((t - from) / 30)) / 4, lean(t)));
  const blown = (t: number): Spot => {
    const u = Math.min(Math.max(0, (t - from) * 4), sum.length - 1);
    const [p, q] = [sum[Math.floor(u)], sum[Math.ceil(u)]];
    return { x: lerp(p.x, q.x, u % 1), y: lerp(p.y, q.y, u % 1) };
  };
  /** `d` pixels along it. */
  const along = (d: number) => ahead({ x: 0, y: 0 }, d, tilt);
  return { tilt, way, lean, blown, along };
};
const TALL = line(45, 1300 * Math.SQRT2);
/** A wide frame takes a flatter one, so the rocket still comes from the side. */
const WIDE = line(55, 2320);

const shiftBy = (p: Spot) => `translate(${p.x.toFixed(3)}px, ${p.y.toFixed(3)}px)`;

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
 * The cloud between the room and the sky, so the climb has no seam: puffs along the two edges
 * of the room that we leave by, its top and its right one, and along the two edges of the sky
 * that we come in by. x = y = 0 is the room's top left corner, `sky` the sky's.
 */
const Bank: React.FC<{ W: number; H: number; sky: Spot }> = ({ W, H, sky }) => {
  const near = (i: number, k: number) => ((i * k) % 1) * 2 - 1;
  const row = (n: number, at: (u: number) => Spot, key: string) =>
    Array.from({ length: n }, (_, i) => {
      const p = at((i + 0.5) / n);
      return <Puff key={key + i} i={i} x={p.x + 90 * near(i, 0.618034)} y={p.y + 90 * near(i, 0.7548)} r={210 + 60 * near(i, 0.57)} />;
    });
  return (
    <>
      {row(Math.round(W / 130), (u) => ({ x: lerp(-200, W + 200, u), y: -190 }), "top")}
      {row(Math.round(H / 130), (u) => ({ x: W + 190, y: lerp(-300, H + 200, u) }), "right")}
      {row(Math.round(H / 130), (u) => ({ x: sky.x - 170, y: lerp(sky.y - 200, sky.y + H + 200, u) }), "left")}
      {row(Math.round(W / 130), (u) => ({ x: lerp(sky.x - 200, sky.x + W + 200, u), y: sky.y + H + 170 }), "bottom")}
      {/* In a wide frame the top edge is a long one: more of it, lower down. */}
      {W > H && row(Math.round(W / 110), (u) => ({ x: lerp(W + 160, -160, u), y: -70 }), "low")}
    </>
  );
};

/** What just happened, `t` frames ago. */
export const Live: React.FC<{ t: number }> = ({ t }) => (
  <Toast w={390}>
    <div style={{ transform: `rotate(${wave(t, 22, 12) * (1 - ease(t, 20, 44))}deg)` }}>
      <EmojiSticker name="party-popper" size={56} edge={0} />
    </div>
    <div>
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>You’re live!</div>
      <div style={{ fontSize: 17, fontWeight: 500, color: K.muted, marginTop: 2 }}>Your new site is out in the world.</div>
    </div>
  </Toast>
);

/**
 * The site goes live on a real laptop. The rocket comes in from the side and flies to the
 * middle, nose first, and the camera goes with it along the same line: past the laptop,
 * through the cloud, into open sky. Then it turns its nose up, and up we go into space.
 */
export const Launch: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const { tilt, way, lean, blown, along } = v ? TALL : WIDE;
  const rising = ramp(f, T.clouds, CLIMB);
  const leaving = ascent(f);
  // How far the camera is along that line. Between the two moves it goes on, slowly.
  const climb = (t: number) => way * ramp(t, T.clouds, CLIMB) + 80 * Math.SQRT2 * ease(t, T.clouds + 14, B.turn + TURN, EZ.inOut);
  const leave = (t: number) => H * 1.2 * ascent(t);
  const C = climb(f);
  /** What the camera leaves behind goes down and to the left. `k`: how near it is. */
  const behind = (k: number) => shiftBy(along(-C * k));
  const sky = along(way - C);

  // The camera in the room: it leans in on the site.
  const inRoom = (t: number): Rig => {
    const base = rig(t, { x: cx, y: H / 2, z: 1.045 }, [{ at: B.near, d: 76, y: H * (v ? 0.52 : 0.485), z: v ? 1.13 : 1.16 }]);
    return { ...base, z: base.z * creep(t, T.launch - 20, T.clouds, 0.035) };
  };
  const room = inRoom(f);
  const near = room.z / 1.045;

  // The rocket. All it does runs along its nose: it comes in from the corner, waits over the desk, crouches, and fires
  // off to the middle of the frame. There the camera keeps it through the clouds, until it turns up and is off before us.
  const size = v ? 300 : 240;
  const middle: Spot = v ? { x: cx - 24, y: 1172 } : { x: cx - 30, y: 706 };
  const run = v ? 440 : 416;
  const lift = (t: number) => ease(t, B.fire - 1, B.fire + 50, Easing.bezier(0.5, 0, 0.3, 1));
  const at = (t: number): Spot => {
    const come = -480 * (1 - (t < B.rocket ? 0 : sp(t, B.rocket, 13, 110, 0.9)));
    const crouch = -30 * ease(t, B.crouch, B.fire - 3) * (1 - ease(t, B.fire - 2, B.fire + 16));
    const hover = wave(t - B.rocket, 70, 5) * (1 - ease(t, B.crouch - 10, B.crouch));
    const on = 40 * ease(t, T.clouds + 24, B.turn + TURN, EZ.inOut); // it cruises, a little ahead of the camera
    const go = 1900 * Math.pow(cl((t - B.exit) / 30), 3);
    return ahead(ahead(middle, -run * (1 - lift(t)) + come + crouch + hover + on, tilt), go, 0);
  };
  // The smoke stays where it was let out: over the desk first, then in the wind above the roof.
  const air = (t: number): Spot => {
    const [wind, p] = [blown(t), along(-1.14 * climb(t))];
    return { x: wind.x + p.x, y: wind.y + p.y + leave(t) };
  };
  const r = at(f);
  const coil = ease(f, B.crouch, B.fire - 3) * (1 - ease(f, B.fire - 2, B.fire + 10));
  const fly = ease(f, B.fire, B.fire + 20) * (1 - ease(f, B.fire + 22, B.fire + 70));
  const dash = ease(f, B.exit, B.exit + 18);
  const burn = lerp(lerp(0.16, 0.42, coil), 1, ease(f, B.fire - 2, B.fire + 3)) - 0.35 * ease(f, T.clouds + 30, T.clouds + 54) + 0.35 * ease(f, B.exit - 4, B.exit + 6);
  // What it does to the desk: a soft shadow under it, and the light of its flame.
  const pad = ahead(middle, -run, tilt);
  const high = cl((pad.y - r.y) / (size * 1.2));

  const step = 2 + ramp(f, B.step, 60);
  // The sky's photo is a little larger than the frame: `over` is how far it reaches above it. From that edge down it thins out into space.
  const skyZ = 1.27 - 0.1 * ease(f, UP, T.end, EZ.inOut);
  const over = ((skyZ - 1) / 2) * H;
  const fade = ease(leaving, 0.004, 0.16, (t) => t) * H * 0.5;
  const skyUp = H * 1.5 * leaving;
  const skyO = 1 - ease(leaving, 0.01, 0.11, (t) => t);

  return (
    <AbsoluteFill>
      {f >= UP && f < ALOFT && <AbsoluteFill style={{ background: CLOUD }} />}
      {f < ALOFT && (
        <AbsoluteFill style={{ transform: behind(1.14) }}>
          {/* It fades out past its top and its right edge, out of sight until the camera goes that way. */}
          <div style={{ position: "absolute", left: 0, top: -EDGE, width: W + EDGE, height: H + EDGE, ...(f >= UP && { maskImage: `linear-gradient(180deg, ${soft(0, EDGE)}), linear-gradient(90deg, ${soft(W + EDGE, W)})`, maskComposite: "intersect", maskRepeat: "no-repeat" }) }}>
            <div style={{ position: "absolute", left: 0, top: EDGE, width: W, height: H, clipPath: f >= UP ? `inset(${SHORT} ${SHORT} -50% -50%)` : undefined }}>
              <Shot photo={v ? FILM.laptop.vert : FILM.laptop.land} fit={v ? 1.15 : 1} focus={[0.5, 0.75]} base={800} layer={2} bleed={slide(f) < 1 || f >= UP} z={room.z} at={[cx, H / 2]} look={[room.x, room.y]} screen={<SitePage age={f - B.site} />} />
            </div>
          </div>
        </AbsoluteFill>
      )}
      {f >= UP && (
        <AbsoluteFill style={{ transform: shiftBy({ x: sky.x, y: sky.y + leave(f) }) }}>
          {/* It fades in past its left and its bottom edge; on the way to space it thins out from the top. */}
          <div
            style={{
              position: "absolute",
              left: -EDGE,
              top: -over,
              width: W + EDGE * 2,
              height: over + H + EDGE,
              maskImage: f < ALOFT ? `linear-gradient(90deg, ${soft(0, EDGE)}), linear-gradient(180deg, ${soft(over + H + EDGE * 0.9, over + H)})` : fade > 1 ? `linear-gradient(180deg, transparent 0px, rgba(0,0,0,0.35) ${fade * 0.45}px, #000 ${fade}px)` : undefined,
              maskComposite: "intersect",
              maskRepeat: "no-repeat",
            }}
          >
            <div style={{ position: "absolute", left: EDGE, top: over, width: W, height: H, clipPath: `inset(-50% -50% ${SHORT} ${SHORT})` }}>
              <Shot photo={v ? FILM.clouds.vert : FILM.clouds.land} z={skyZ} at={[cx, H * 0.5]} bleed />
            </div>
          </div>
        </AbsoluteFill>
      )}
      {f >= UP && f < ALOFT && (
        <AbsoluteFill style={{ transform: behind(1), opacity: ease(rising, 0, 0.03, (t) => t) * (1 - ease(rising, 0.93, 0.995, (t) => t)) }}>
          <Bank W={W} H={H} sky={along(way)} />
        </AbsoluteFill>
      )}
      {/* On the desk: where we are, and what just happened. */}
      {f < T.clouds + 30 && (
        <AbsoluteFill style={{ transform: behind(1.3) }}>
          <Pop f={f} at={B.tracker} x={cx} y={v ? 322 : 92} from={0.8} dy={-60} damping={14}>
            <FilmTracker p={step} compact={v} />
          </Pop>
          <Look x={cx + (room.x - cx) * 1.2} y={H / 2 + (room.y - H / 2) * 1.2} z={near} ax={cx} ay={H / 2}>
            <Pop f={f} at={B.toast} x={v ? 350 : 352} y={v ? 548 : 318} dy={90} from={0.8} damping={14}>
              <Live t={f - B.toast} />
            </Pop>
          </Look>
        </AbsoluteFill>
      )}

      {/* Above the clouds: the promise, alone with the rocket. */}
      {f >= B.title - 2 && skyO > 0 && (
        <AbsoluteFill style={{ transformOrigin: `${cx}px ${H * 0.4}px`, transform: `translateY(${skyUp.toFixed(3)}px) scale(${creep(f, B.title, T.end + 10, 0.045).toFixed(5)})`, opacity: skyO }}>
          <Put x={cx} y={v ? 598 : 316}>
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
        </AbsoluteFill>
      )}

      {f >= B.rocket && f < T.clouds + 10 && (
        <div style={{ position: "absolute", left: r.x, top: pad.y, width: 0, height: 0, transform: `translateY(${along(-C * 1.14).y.toFixed(3)}px)` }}>
          <div style={{ position: "absolute", left: -size * 0.72, top: size * 0.5, width: size * 1.3, height: size * 0.26, background: "radial-gradient(closest-side, rgba(52,22,4,0.6), rgba(52,22,4,0))", opacity: 1 - high, transform: `scale(${1 + 0.4 * high})` }} />
          <div style={{ position: "absolute", left: -size * 2, top: -size * 0.1, width: size * 3, height: size * 1.1, background: "radial-gradient(closest-side, rgba(255,190,110,0.9), rgba(255,140,70,0.35) 45%, rgba(255,120,60,0))", mixBlendMode: "screen", opacity: cl(burn - 0.1) * (1 - high) }} />
        </div>
      )}
      {f >= B.fire - 6 && (
        // It leaves its smoke behind with the clouds.
        <AbsoluteFill style={{ opacity: 1 - ease(f, T.end - 10, T.end + 2, (t) => t) }}>
          <Smoke f={f} from={B.fire - 6} lit={B.fire} size={size} at={at} lean={lean} air={air} />
        </AbsoluteFill>
      )}
      {f >= B.rocket && r.y > -size * 1.4 && (
        <Rocket f={f} x={r.x} y={r.y} lean={lean(f)} size={size} burn={burn} long={1 - 0.14 * coil + 0.2 * fly + 0.14 * dash} wide={1 + 0.12 * coil - 0.12 * fly - 0.08 * dash} />
      )}
    </AbsoluteFill>
  );
};
