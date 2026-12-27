// ---------------------------------------------------------------------------
// Drawing: the few shapes the header's scene is made of, no SVG ids: several cards share a page safely
// ---------------------------------------------------------------------------
// Drawing: a rectangle, a path, a line, a disc, and a drawing put at a place and a scale; `more` is any other attribute.
export const lsNum = (n) => String(Math.round(n * 100) / 100);
export const lsRect = (x, y, w, h, fill, round = 0, more = "") =>
  `<rect x="${lsNum(x)}" y="${lsNum(y)}" width="${lsNum(w)}" height="${lsNum(h)}"${round ? ` rx="${round}"` : ""} fill="${fill}"${more ? ` ${more}` : ""}/>`;
export const lsPath = (d, fill, more = "") => `<path d="${d}" fill="${fill}"${more ? ` ${more}` : ""}/>`;
export const lsLine = (d, stroke, width = 1, more = "") =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"${more ? ` ${more}` : ""}/>`;
export const lsDisc = (x, y, radius, fill, more = "") => `<circle cx="${lsNum(x)}" cy="${lsNum(y)}" r="${radius}" fill="${fill}"${more ? ` ${more}` : ""}/>`;
export const lsAt = (x, y, scale, drawing, more = "") => `<g transform="translate(${lsNum(x)} ${lsNum(y)}) scale(${scale})"${more ? ` ${more}` : ""}>${drawing}</g>`;
export const lsCloud = (x, y, k, a, b) =>
  lsAt(
    x,
    y,
    k,
    `${lsPath("M2 14q-1-6 5-7q1-7 9-6q7-2 10 5q7-1 7 5q3 3-1 5H5q-3 0-3-2Z", a)}${lsPath("M2 14q6 1 9-1q5 2 9-.5q5 2 13-1.5q2 3-2 5H5q-3 0-3-2Z", b)}${lsPath("M9 6q2-3 6-3q-3 1.5-3.5 4Z", "#fff", 'opacity=".7"')}`,
  );
export const lsTree = (x, y, k, t) =>
  lsAt(
    x,
    y,
    k,
    `${lsPath("M-1.6 0Q-.8-8-1.2-14H1.2Q.8-8 1.8 0Z", t[3])}${lsLine("M0-9L-3.5-14M0-11L3.5-16", t[3], 1)}${lsDisc(-5.5, -16, 5.5, t[0])}${lsDisc(5.5, -17, 5.8, t[0])}${lsDisc(0, -23, 7, t[0])}${lsDisc(-3, -21, 5.5, t[1])}${lsDisc(4, -20, 4.8, t[1])}${lsDisc(-1.5, -26, 4, t[2])}${lsDisc(-6.5, -18, 2.6, t[2])}${lsDisc(4.5, -22, 2.2, t[2])}${lsLine("M-3-15q1 1.5 2.5 1M4-14q1 1 2.5 .3M1-19q1 1 2 .5", t[3], 0.5, 'opacity=".5"')}`,
  );
export const lsStars = (xs) => xs.map(([x, y, q]) => lsDisc(x, y, q, "#eef3ff")).join("");
// The leaves of the trees from the darkest to the lightest, then the trunk.
export const LS_LEAVES = { day: ["#3f8250", "#57a062", "#7fbf78", "#6f4f35"], night: ["#1a3834", "#264b42", "#35604f", "#2c2a2c"] };
