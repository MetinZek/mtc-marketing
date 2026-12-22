import type { Photo } from "../design/story/photo";
import { PHOTOS } from "../design/story/photo";

type Both = { land: Photo; vert: Photo };
const wide = (src: string): Photo => ({ src: `story/${src}-16x9.jpg`, w: 1672, h: 941 });
const tall = (src: string): Photo => ({ src: `story/${src}-9x16.jpg`, w: 941, h: 1672 });

export const FILM: Record<"room" | "chairs" | "desk" | "meadow" | "phone" | "laptop" | "clouds" | "earth", Both> = {
  room: { land: { ...wide("chairs"), src: "story/chairs-16x9-room.jpg" }, vert: { ...tall("chairs"), src: "story/chairs-9x16-room.jpg" } },
  chairs: { land: wide("chairs"), vert: tall("chairs") },
  desk: { land: { ...wide("desk"), src: "story/desk-16x9-soft.jpg" }, vert: { ...tall("desk"), src: "story/desk-9x16-soft.jpg" } },
  meadow: { land: wide("meadow"), vert: tall("meadow") },
  phone: { land: PHOTOS.phone.land!, vert: PHOTOS.phone.vert! },
  laptop: { land: PHOTOS.laptop.land!, vert: PHOTOS.laptop.vert! },
  clouds: { land: wide("clouds"), vert: tall("clouds") },
  earth: { land: wide("earth"), vert: { src: "story/earth-9x16.jpg", w: 916, h: 1717 } },
};

/** Loose chairs (scripts/chairs.py): where each cut-out sits in its photo. */
export const CHAIRS = {
  land: { fmt: "16x9", y: 508, h: 404, feet: 374, x: [108, 482, 810, 1145], w: [422, 386, 385, 505], mid: [332, 668, 1006, 1339] },
  vert: { fmt: "9x16", y: 1004, h: 296, feet: 280, x: [6, 244, 453, 661], w: [274, 245, 244, 280], mid: [154, 366, 576, 785] },
};
