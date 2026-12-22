import React from "react";
import { AbsoluteFill } from "remotion";
import { AppIcon, EmojiSticker, Logo, Sticker } from "../design/parts";
import { useLay } from "../design/story/lay";
import { TeamCard } from "../design/StyleA";
import { K, ROLES, TONES, TYPE } from "../design/tokens";
import { cursor, M_PIECES, M_R } from "../hire/kit";
import { CAM, click, dolly, ease, EZ, lerp, Look, Pointer, Pop, Put, Shot, sp, wave, Words, zoom } from "./kit";
import { FILM } from "./photos";
import { T } from "./time";

/** The official icon's own blue, and where its M sits (icon pixels, 1024 square). */
const ICON_BLUE = "#209afd";
const M_OFF = { x: -20.75, y: 0.5 };

/** Where each role flies in from: offset, spin, size. */
const FROM = [
  { x: -1300, y: 420, r: -210, s: 1.9 },
  { x: -280, y: -1000, r: 240, s: 1.7 },
  { x: 420, y: 1050, r: -250, s: 1.8 },
  { x: 1320, y: -360, r: 220, s: 2 },
];

/** Frames of the scene's beats. */
const B = { iris: 347, fly: 354, lock: 385, tile: 396, move: 416, land: 443, card: 432, hand: 508, click: 552, flood: 562, open: 588 };

export const Turn: React.FC<{ f: number }> = ({ f }) => {
  const { v, W, H, cx } = useLay();
  const mid = v ? 758 : H / 2;
  const S = v ? 500 : 470;
  const card = v ? { x: 540, y: 902, s: 0.88 } : { x: 1400, y: 540, s: 1 };
  const icon = { x: card.x - 288 * card.s, y: card.y - 282.5 * card.s, size: 64 * card.s };
  const btn = { x: card.x, y: card.y + 273 * card.s, w: 640 * card.s, h: 84 * card.s };

  // The camera drifts in, then leans on the button as it is pressed.
  const push = 1 + 0.03 * ease(f, 440, 560, (t) => t);
  const dive = ease(f, B.click + 6, B.open + 4, CAM);
  const cam = dolly({ x: W / 2, y: H / 2, z: push }, { x: btn.x, y: btn.y, z: 1.9 }, dive);

  // White calm opens out of the mess.
  const R = Math.hypot(W, H) * 0.62;
  const open = ease(f, B.iris, B.iris + 24, CAM);
  const white = 1 - ease(f, B.move - 2, B.move + 34);

  // Four roles → one M → the app icon → the card's own icon.
  const k = S / 1024;
  const turnWhite = ease(f, B.tile - 1, B.tile + 7);
  const tile = f < B.tile ? 0 : sp(f, B.tile, 10, 170, 0.8);
  const jolt = (at: number, amt: number) => (f < at ? 0 : amt * Math.exp(-(f - at) / 7) * Math.sin((f - at) * 0.3));
  const knock = 1 + jolt(B.lock, 0.14) + jolt(B.tile, 0.06);
  const go = ease(f, B.move, B.land, CAM);
  const open2 = f < B.card ? 0 : sp(f, B.card, 13, 120, 0.9);
  const cs = lerp(0.12, 1, open2);
  const lift = Math.sin(go * Math.PI) * (v ? -60 : -120);
  const tx = lerp(cx, icon.x, go);
  const ty = lerp(mid, icon.y, go) + lift;
  const tsize = zoom(S, icon.size * lerp(1, cs, ease(go, 0.75, 1)), go);

  const press = click(f, B.click);
  const bloom = ease(f, B.click, B.click + 10, EZ.out) * (1 - ease(f, B.click + 12, B.click + 46));
  const h = cursor(
    f,
    v
      ? [
          { f: B.hand, x: 1010, y: 1980 },
          { f: B.click - 8, x: 712, y: 1152 },
          { f: B.click + 60, x: 720, y: 1160 },
        ]
      : [
          { f: B.hand, x: 1800, y: 1180 },
          { f: B.click - 8, x: 1592, y: 826 },
          { f: B.click + 60, x: 1600, y: 834 },
        ],
  );

  // The pressed button becomes the whole frame.
  const flood = ease(f, B.flood, B.open + 4, CAM);
  const bx = W / 2 + (btn.x - cam.x) * cam.z;
  const by = H / 2 + (btn.y - cam.y) * cam.z;

  return (
    <AbsoluteFill>
      {f >= B.move - 4 && (
        <Look x={cam.x} y={cam.y} z={cam.z} ax={W / 2} ay={H / 2}>
          <Shot photo={v ? FILM.meadow.vert : FILM.meadow.land} z={1.1 - 0.06 * ease(f, B.move, T.discover, EZ.out)} at={[cx, H * 0.62]} />
          {/* The photo starts out all MTC blue, then its own colours come through. */}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #3f6bff 0%, #8f7bff 60%, #5b8cff 100%)", mixBlendMode: "color", opacity: 0.92 * (1 - ease(f, B.move + 16, B.move + 84)) }} />
          <AbsoluteFill
            style={{ background: `radial-gradient(${v ? 780 : 900}px ${v ? 820 : 760}px at ${card.x}px ${card.y}px, rgba(255,255,255,0.95) 0%, rgba(214,228,255,0.7) 45%, rgba(214,228,255,0) 100%)`, opacity: 0.9 * bloom }}
          />
          {v ? (
            <>
              <Pop f={f} at={446} x={cx} y={326} from={0.6} dy={30} drift={0}>
                <Logo h={46} />
              </Pop>
              <Put x={cx} y={452}>
                <Words f={f} at={[452, 463]} lines={[["One", "team."], ["Four", "disciplines."]]} color={K.ink} fresh={K.blue} style={{ ...TYPE.hero, fontSize: 92 }} />
              </Put>
            </>
          ) : (
            <Put x={150} y={(H - 130) / 2} ax={0}>
              <div style={{ transformOrigin: "0 50%", transform: `translateY(${(1 - sp(f, 446, 13, 150, 0.8)) * 30}px)`, willChange: "transform", opacity: ease(f, 446, 454, EZ.out) }}>
                <Logo h={56} />
              </div>
              <Words
                f={f}
                at={[452, 463, 469]}
                lines={[["One", "team."], ["Four"], ["disciplines."]]}
                align="left"
                color={K.ink}
                fresh={K.blue}
                style={{ ...TYPE.hero, fontSize: 116, marginTop: 42 }}
              />
              <div
                style={{
                  marginTop: 38,
                  width: 640,
                  fontSize: 30,
                  fontWeight: 500,
                  letterSpacing: "-0.018em",
                  lineHeight: 1.38,
                  opacity: ease(f, 482, 500, EZ.out),
                  transform: `translateY(${(1 - sp(f, 482, 15, 130, 0.8)) * 26}px)`,
                  willChange: "transform",
                }}
              >
                Brand, website, social and content. One team, from the first idea to launch day.
              </div>
            </Put>
          )}
          {/* The card unfolds out of its icon. */}
          {f >= B.card && (
            <Look x={icon.x} y={icon.y} ax={icon.x} ay={icon.y} z={cs} o={ease(f, B.card, B.card + 7, EZ.out)}>
              <Put x={card.x} y={card.y} s={card.s}>
                <TeamCard
                  age={f - B.card - 4}
                  checksAt={[30, 41, 52, 63]}
                  icon={0}
                  press={press}
                  tilt={(1 - press) * 14}
                  label={1 - ease(f, B.flood - 2, B.flood + 8)}
                />
              </Put>
            </Look>
          )}
          {!v && (
            <Pop f={f} at={503} x={1652} y={172} rot={6} spin={-30}>
              <Sticker tone="blue" size={28} shine={lerp(60, 10, ease(f, 503, 545, EZ.out)) + wave(f, 260, 3)}>
                Ready when you are
              </Sticker>
            </Pop>
          )}
          <Pop f={f} at={510} x={v ? 186 : 1044} y={v ? 1192 : 874} rot={-10} spin={50} drift={5}>
            <EmojiSticker name="sparkles" size={v ? 104 : 118} edge={4} />
          </Pop>
        </Look>
      )}

      {/* White: first as a circle out of the desk, then as a veil lifting off the field. */}
      {white > 0 && (
        <>
          <div style={{ position: "absolute", left: cx - R * 1.12 * open, top: mid - R * 1.12 * open, width: R * 2.24 * open, height: R * 2.24 * open, borderRadius: "50%", background: "#ffd2b0", opacity: 0.9 * white }} />
          <div style={{ position: "absolute", left: cx - R * open, top: mid - R * open, width: R * 2 * open, height: R * 2 * open, borderRadius: "50%", background: "#ffffff", opacity: white }} />
        </>
      )}

      <Look x={cam.x} y={cam.y} z={go < 1 ? 1 : cam.z} ax={go < 1 ? cam.x : W / 2} ay={go < 1 ? cam.y : H / 2}>
        {/* A ring of light when the M locks. */}
        {f >= B.lock && f < B.lock + 34 && (
          <div
            style={{
              position: "absolute",
              left: cx - S * lerp(0.4, 1.35, ease(f, B.lock, B.lock + 34, EZ.out)),
              top: mid - S * lerp(0.4, 1.35, ease(f, B.lock, B.lock + 34, EZ.out)),
              width: 2 * S * lerp(0.4, 1.35, ease(f, B.lock, B.lock + 34, EZ.out)),
              height: 2 * S * lerp(0.4, 1.35, ease(f, B.lock, B.lock + 34, EZ.out)),
              borderRadius: "50%",
              background: "radial-gradient(closest-side, rgba(120,180,255,0) 55%, rgba(120,180,255,0.55) 82%, rgba(120,180,255,0) 100%)",
              opacity: 1 - ease(f, B.lock + 4, B.lock + 34),
            }}
          />
        )}
        {f >= B.fly && (
          <Put x={tx} y={ty} s={(tsize / S) * knock} q={tsize > 200 ? 2 : tsize > 90 ? 1 : 0.3}>
            <div style={{ position: "relative", width: S, height: S }}>
              {tile > 0 && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: S * 0.27,
                    background: ICON_BLUE,
                    transform: `scale(${lerp(0.2, 1, tile)})`,
                    boxShadow: `0 ${S * 0.1}px ${S * 0.22}px -${S * 0.07}px rgba(32,120,253,${0.55 * (1 - go)})`,
                  }}
                />
              )}
              {f < B.move ? (
                M_PIECES.map((p, i) => {
                  const a = B.fly + i * 2.5;
                  const q = f < a ? 0 : sp(f, a, 19, 170, 0.9);
                  const from = FROM[i];
                  const w = (p.len + 2 * M_R) * k;
                  const t = 2 * M_R * k;
                  return (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: S / 2 + (p.x + M_OFF.x) * k - w / 2,
                        top: S / 2 + (p.y + M_OFF.y) * k - t / 2,
                        width: w,
                        height: t,
                        borderRadius: t / 2,
                        backgroundImage: TONES[ROLES[i].tone].base,
                        transform: `translate(${from.x * (1 - q)}px, ${from.y * (1 - q)}px) rotate(${p.ang + from.r * (1 - q)}deg) scale(${lerp(from.s, 1, q)})`,
                        opacity: ease(f, a, a + 5),
                        overflow: "hidden",
                      }}
                    >
                      <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: turnWhite }} />
                    </div>
                  );
                })
              ) : (
                <div style={{ position: "absolute", inset: 0 }}>
                  <AppIcon size={S} />
                </div>
              )}
            </div>
          </Put>
        )}
        <Pointer x={h.x} y={h.y} s={(v ? 1.35 : 1.5) * lerp(1, 0.9, (1 - press) / 0.08)} o={f >= B.hand ? 1 - ease(f, B.flood + 4, B.flood + 14) : 0} />
      </Look>

      {flood > 0 && (
        <div
          style={{
            position: "absolute",
            left: lerp(bx, W / 2, flood),
            top: lerp(by, H / 2, flood),
            width: zoom(btn.w * cam.z * press, W * 1.04, flood),
            height: zoom(btn.h * cam.z * press, H * 1.04, flood),
            transform: "translate(-50%, -50%)",
            borderRadius: lerp(22 * card.s * cam.z, 0, ease(flood, 0.7, 1, (t) => t)),
            background: K.blue,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** When the first step starts opening over the blue. */
export const TURN_OPENS = B.open;
