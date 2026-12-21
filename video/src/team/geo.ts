// Layout per format, in stage units around the stage center (see
// components/Layout.tsx). 16:9 uses the width for side-by-side layouts;
// 9:16 stacks inside the Instagram Reels safe zone (stage ±500).

export type Rect = { x: number; y: number; w: number; h: number };

const wide = () => {
  const roleXs = [-540, -180, 180, 540];
  return {
    v: false,
    pill: { y: -322, h: 190, circle: 146, font: 66, pad: 22 },
    inbox: { y: 100, w: 1080, h: 560, head: 88, rowH: 74, gap: 10, inset: 24, k: 1 },
    role: (i: number): Rect => ({ x: roleXs[i], y: 100, w: 320, h: 330 }),
    busY: -160,
    trunkX: 0,
    total: { y: 352, w: 520, h: 88 },
    card: { x: 0, y: 90, w: 1240, h: 560 },
    cin: {
      head: -232,
      prompt: -150,
      promptW: 1150,
      promptH: 92,
      node: -12,
      nodeR: 50,
      nodeXs: [-420, -140, 140, 420],
      label: 66,
      status: 98,
      divider: 134,
      teamLabel: 166,
      team: 224,
      teamXs: [-360, -135, 90, 315],
      k: 1,
    },
    chips: { y: 440, xs: [-330, 0, 330], w: 290, h: 80 },
    fin: { logoW: 660, logoY: -70, tagY: 88, tagSize: 50, ctaY: 204 },
  };
};

const tall = () => ({
  v: true,
  pill: { y: -412, h: 170, circle: 128, font: 58, pad: 20 },
  inbox: { y: 85, w: 960, h: 760, head: 96, rowH: 86, gap: 10, inset: 22, k: 1.12 },
  role: (i: number): Rect => ({ x: 45, y: -200 + i * 160, w: 850, h: 140 }),
  busY: -300,
  trunkX: -445,
  total: { y: 432, w: 640, h: 84 },
  card: { x: 0, y: 60, w: 960, h: 600 },
  cin: {
    head: -258,
    prompt: -170,
    promptW: 890,
    promptH: 90,
    node: -28,
    nodeR: 44,
    nodeXs: [-330, -110, 110, 330],
    label: 42,
    status: 72,
    divider: 112,
    teamLabel: 146,
    team: 206,
    teamXs: [-350, -125, 100, 325],
    k: 0.95,
  },
  chips: { y: 432, xs: [-305, 0, 305], w: 285, h: 76 },
  fin: { logoW: 620, logoY: -100, tagY: 54, tagSize: 46, ctaY: 176 },
});

export const geoFor = (v: boolean) => (v ? tall() : wide());
export type Geo = ReturnType<typeof wide>;
