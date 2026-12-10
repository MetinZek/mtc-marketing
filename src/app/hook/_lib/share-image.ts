import { LOGO_PATHS } from "../_components/Logo";
import { venue } from "../_data/menu";
import type { TableSnapshot } from "./table-physics";

/**
 * Draws the tray as it sits on the table into a 1080x1350 picture (the
 * Instagram portrait size), with the logo, the total and where to order.
 * Everything is drawn from this site's own files, so the canvas stays
 * exportable.
 */

const W = 1080;
const H = 1350;
const NAVY = "#142b49";
const AMBER = "#f4a915";
const TRAY = "#0b4ad1";
const PAPER = "#f4f0e6";

function fontVar(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  const [vx, vy, vw] = LOGO_PATHS.viewBox.split(" ").map(Number) as [number, number, number, number];
  const s = width / vw;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.translate(-vx, -vy);
  ctx.fillStyle = "#ffffff";
  ctx.fill(new Path2D(LOGO_PATHS.hook));
  ctx.fillStyle = AMBER;
  ctx.fill(new Path2D(LOGO_PATHS.fish));
  ctx.fill(new Path2D(LOGO_PATHS.chips));
  ctx.strokeStyle = AMBER;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 6.4;
  ctx.stroke(new Path2D(LOGO_PATHS.glyph));
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(LOGO_PATHS.eye[0], LOGO_PATHS.eye[1], LOGO_PATHS.eye[2], 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Faint newspaper columns on the tray liner, like the HOOK paper. */
function drawNewsprint(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, news: string) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = "rgba(22,20,15,0.16)";
  ctx.font = `${Math.round(w * 0.2)}px ${news}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("HOOK", x + w * 0.04, y + h * 0.03);
  ctx.font = `${Math.round(w * 0.05)}px ${news}`;
  ctx.fillText("049-61-61-13", x + w * 0.6, y + h * 0.06);
  ctx.fillText("FISH  CHIPS", x + w * 0.62, y + h * 0.84);
  const cols = 6;
  const gap = w * 0.025;
  const colW = (w - gap * (cols + 1)) / cols;
  ctx.fillStyle = "rgba(22,20,15,0.09)";
  for (let c = 0; c < cols; c += 1) {
    const cx = x + gap + c * (colW + gap);
    for (let ly = y + h * 0.26; ly < y + h * 0.96; ly += 13) {
      const len = colW * (0.72 + ((c * 31 + ly * 7) % 28) / 100);
      ctx.fillRect(cx, ly, len, 4);
    }
  }
  ctx.restore();
}

export async function drawTrayImage(snapshot: TableSnapshot, totalCents: number, count: number) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  const fun = fontVar("--font-titan", "sans-serif");
  const news = fontVar("--font-anton", "sans-serif");
  const sans = fontVar("--font-rubik", "sans-serif");
  await Promise.all([
    document.fonts.load(`120px ${fun}`),
    document.fonts.load(`60px ${news}`),
    document.fonts.load(`500 30px ${sans}`),
  ]).catch(() => undefined);

  // Ground
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, H * 0.5, 60, W / 2, H * 0.5, W * 0.8);
  glow.addColorStop(0, "rgba(11,74,209,0.45)");
  glow.addColorStop(1, "rgba(11,74,209,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  drawLogo(ctx, W / 2 - 150, 40, 300);

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.font = `46px ${news}`;
  ctx.letterSpacing = "6px";
  ctx.fillText("TABAKAJA IME", W / 2, 262);
  ctx.letterSpacing = "0px";

  // The tray: blue rim, newspaper liner, then the food where it was left
  const area = { x: 70, y: 300, w: W - 140, h: 740 };
  const scale = Math.min((area.w - 56) / snapshot.width, (area.h - 56) / snapshot.height);
  const pw = snapshot.width * scale;
  const ph = snapshot.height * scale;
  const px = (W - pw) / 2;
  const py = area.y + (area.h - ph) / 2;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = TRAY;
  roundRect(ctx, px - 26, py - 26, pw + 52, ph + 52, 40);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PAPER;
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fill();
  drawNewsprint(ctx, px, py, pw, ph, news);

  const images = await Promise.all(snapshot.items.map((item) => loadImage(item.product.image).catch(() => null)));
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.clip();
  snapshot.items.forEach((item, i) => {
    const img = images[i];
    if (!img) return;
    ctx.save();
    ctx.translate(px + item.x * scale, py + item.y * scale);
    ctx.rotate(item.angle);
    ctx.shadowColor = "rgba(0,0,0,0.32)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(img, (-item.w * scale) / 2, (-item.h * scale) / 2, item.w * scale, item.h * scale);
    ctx.restore();
  });
  ctx.restore();

  // Total and where to get it
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = `500 30px ${sans}`;
  ctx.fillText(`${count} ${count === 1 ? "artikull" : "artikuj"}`, 90, 1130);
  ctx.fillStyle = "#ffffff";
  ctx.font = `96px ${fun}`;
  ctx.fillText(`€${(totalCents / 100).toFixed(2)}`, 84, 1228);
  ctx.textAlign = "right";
  ctx.fillStyle = AMBER;
  ctx.font = `44px ${news}`;
  ctx.fillText("POROSIT NË WOLT", W - 90, 1170);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = `500 28px ${sans}`;
  ctx.fillText(`${venue.instagramHandle} · ${venue.phoneDisplay}`, W - 90, 1220);
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = `400 24px ${sans}`;
  ctx.fillText(`${venue.street}, ${venue.city}`, W / 2, 1300);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Export failed"))), "image/png");
  });
}

/** Shares the picture where the device can (phones), otherwise downloads it. */
export async function shareTrayImage(blob: Blob) {
  const file = new File([blob], "tabakaja-ime-hook.png", { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] }) && window.matchMedia("(pointer: coarse)").matches) {
    try {
      await nav.share({ files: [file], title: "Tabakaja ime nga HOOK", text: `Tabakaja ime nga HOOK Fish & Chips ${venue.instagramHandle}` });
      return "shared" as const;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled" as const;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded" as const;
}
