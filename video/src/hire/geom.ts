// Pure geometry helpers (no React), so they can be tested on their own.

/**
 * CSS matrix3d that maps a w × h box (transform-origin 0 0) onto four
 * corners: top-left, top-right, bottom-right, bottom-left. Used to put the
 * delivered website on the laptop screen in the client's photo.
 */
export const quad = (w: number, h: number, pts: [number, number][]) => {
  const adj = (m: number[]) => [
    m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
    m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
    m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
  ];
  const mm = (a: number[], b: number[]) => {
    const c = new Array(9).fill(0);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) c[3 * i + j] += a[3 * i + k] * b[3 * k + j];
    return c;
  };
  const mv = (m: number[], v: number[]) => [0, 1, 2].map((i) => m[3 * i] * v[0] + m[3 * i + 1] * v[1] + m[3 * i + 2] * v[2]);
  const basis = (p: [number, number][]) => {
    const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1];
    const v = mv(adj(m), [p[3][0], p[3][1], 1]);
    return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
  };
  // Order for the solve: TL, TR, BL, BR.
  const src: [number, number][] = [[0, 0], [w, 0], [0, h], [w, h]];
  const dst: [number, number][] = [pts[0], pts[1], pts[3], pts[2]];
  const t = mm(basis(dst), adj(basis(src))).map((x, _i, a) => x / a[8]);
  return `matrix3d(${[t[0], t[3], 0, t[6], t[1], t[4], 0, t[7], 0, 0, 1, 0, t[2], t[5], 0, t[8]].join(",")})`;
};
