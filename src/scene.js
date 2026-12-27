// ---------------------------------------------------------------------------
// The header's scene: the grid's pylons, the meter with its needle, and the house in section, a room per load
// ---------------------------------------------------------------------------
import { FILLERS, ROOM_H, ROOMS } from "./appliances.js";
import { lsAt, lsCloud, lsDisc, lsLine, lsNum, lsPath, lsRect, lsStars, lsTree, LS_LEAVES } from "./drawing.js";

// The house and its meter stand in the last 262 px of a 412 × 90 drawing; the landscape goes on at its left, far enough
// for the widest cards. The ground is 10 px high. No SVG ids: several cards share a page safely.
export const LEFT = -1200;
export const RIGHT = 412;

// The colours of a state, for the wires and the badges.
export const WIRES = { normal: "#2fae66", limited: "#e08a00", shed: "#d64545", waiting: "#3f86e0", unknown: "#8a93a1" };
const BADGES = { normal: "#1f7a45", limited: "#a86200", shed: "#c23636", waiting: "#2560ad", unknown: "#5d6472" };
const SIGNS = {
  normal: "M-2.2 .2L-.6 1.9L2.3 -1.7",
  limited: "M0 -2.4V2.2M-2 .4L0 2.4L2 .4",
  shed: "M-1.3 -2V2M1.3 -2V2",
  waiting: "M0 -2.3V.2L1.7 1.3",
  unknown: "M-1.5 -1.2Q-1.5 -2.7 0 -2.7T1.5 -1.3Q1.5 -.4 0 .5M0 2.5V2.6",
};
// A room's light goes with its load: full, lowered, off, bluish, greyed.
const DIMS = { limited: ["#2a1c05", 0.1], shed: ["#0b1230", 0.44], waiting: ["#14306b", 0.26], unknown: ["#79818d", 0.5] };
// The colours of the scene, by day and by night.
const DAY = {
  sky: ["#9dcdf0", "#fdeed6"],
  hills: ["#c9dccb", "#a6c89f", "#82ad79"],
  roof: "#5a6a84",
  roofL: "#6d7e99",
  tile: "#435069",
  eave: "#36435a",
  wall: "#f5ead9",
  stone: "#c9b79e",
  steel: "#5c6b80",
  ground: "#5f8a54",
  grass: "#75a367",
  path: "#d8c9b0",
  pane: "#cfe8fa",
  box: "#fff",
};
const NIGHT = {
  sky: ["#0e1735", "#3b426f"],
  hills: ["#2c3a5c", "#22314c", "#1b283d"],
  roof: "#313d52",
  roofL: "#3d4a62",
  tile: "#232d3e",
  eave: "#1c2431",
  wall: "#8d8371",
  stone: "#6b6254",
  steel: "#7c8caa",
  ground: "#1c2d26",
  grass: "#274034",
  path: "#4b4a4a",
  pane: "#ffd98a",
  box: "#d9dee6",
};
const pylon = (x, y, h, C) => {
  const k = h / 40;
  return lsAt(
    x,
    y,
    k,
    `${lsLine("M-7 0L-2-27L0-40L2-27L7 0", C.steel, 1.3)}${lsLine("M-6-5L4.8-12M6-5L-4.8-12M-4.8-12L3.3-20M4.8-12L-3.3-20M-3.3-20L2-27M3.3-20L-2-27M-6-5H6M-4.8-12H4.8M-3.3-20H3.3", C.steel, 0.6)}${lsLine("M-11-27H11M-8.5-33.5H8.5M-11-27L-1.5-30M11-27L1.5-30M-8.5-33.5L-.8-36M8.5-33.5L.8-36", C.steel, 0.9)}${[
      [-10.5, -27],
      [10.5, -27],
      [-8, -33.5],
      [8, -33.5],
    ]
      .map(([a, b]) => lsLine(`M${a} ${b}v2.8`, "#b06a4b", 1.3))
      .join("")}${lsRect(-8.5, -1, 4, 1.5, "#a9a39a")}${lsRect(4.5, -1, 4, 1.5, "#a9a39a")}`,
  );
};
// The rooms: where they start, their whole width, the width of a wall between two, the ceiling.
const X0 = 191;
const INSIDE = 211;
const WALL = 2.7;
const CEILING = 38;

export const skyOf = (night) => (night ? NIGHT : DAY).sky;
// `loads`: up to four { kind, state }; `share`: the power drawn over the limit, null when either is not known; `known`:
// false when the coordinator says nothing.
export const sceneSvg = ({ loads, share, known }, night) => {
  const C = night ? NIGHT : DAY,
    t = night ? LS_LEAVES.night : LS_LEAVES.day;
  let s = "";
  s += night
    ? lsStars(Array.from({ length: Math.ceil((170 - LEFT) / 47) }, (_, i) => [LEFT + i * 47 + ((i * i) % 29), 3 + ((i * 7) % 13), i % 2 ? 0.8 : 0.5])) +
      lsDisc(178, 15, 6, "#f4f1dc") +
      lsDisc(180.8, 13.2, 5.1, "#18223f")
    : `${lsDisc(178, 16, 13, "#ffe7a3", 'opacity=".45"')}${lsDisc(178, 16, 7, "#ffd45e")}${lsCloud(238, 1, 0.6, "#fff", "#dfe9f0")}`;
  const hill = (y, a, b, k) => {
    let d = `M${LEFT} ${y}`;
    for (let x = LEFT; x < RIGHT; x += 400) d += `q100 ${-a} 200 ${-b}t200 ${b}`;
    return lsPath(`${d}V84H${LEFT}Z`, k);
  };
  s += hill(60, 16, 6, C.hills[0]) + hill(68, 13, 4, C.hills[1]) + hill(76, 8, 2, C.hills[2]);
  // a village far away
  s +=
    [
      [58, 64, 0.8],
      [66, 66, 0.65],
      [75, 64.5, 0.75],
    ]
      .map(([x, y, k]) =>
        lsAt(x, y, k, `${lsRect(-4, -5, 8, 5, night ? "#5d6480" : "#f0e4d2")}${lsPath("M-5-5L0-9L5-5Z", night ? "#4a4460" : "#c07a62")}${lsRect(-1.2, -3.6, 2.4, 2, night ? "#ffd98a" : "#8fb6cc")}`),
      )
      .join("") + [48, 52, 82, 87].map((x, i) => lsTree(x, 66 + (i % 2), 0.24, t)).join("");
  let wires = "M31 57Q66 68 92 58.5M14 57Q56 70 105 58.5M29.5 51Q66 61 93 54.5";
  // The line goes on past the left edge of the widest card.
  for (let x = 22; x > LEFT; x -= 150) {
    s += pylon(x, 80, 38, C);
    wires += `M${x - 140} 57Q${x - 75} 68 ${x - 10} 57M${x - 142} 51Q${x - 75} 62 ${x - 8} 51`;
  }
  s += pylon(98, 73, 24, C) + lsLine(wires, C.steel, 0.6);
  s +=
    lsRect(LEFT, 80, RIGHT - LEFT, 10, C.ground) +
    lsRect(LEFT, 80, RIGHT - LEFT, 1.6, C.grass) +
    lsLine(Array.from({ length: Math.ceil((190 - LEFT) / 7) }, (_, i) => `M${LEFT + i * 7} 81l-1-2.5M${LEFT + i * 7} 81l.8-3`).join(""), C.grass, 0.6);
  // the garden: fence, tree, bushes, the transformer's pole
  s +=
    lsLine("M108 74.5H150M108 78H150", night ? "#5b5a63" : "#fff", 0.9) +
    Array.from({ length: 8 }, (_, i) => lsPath(`M${109 + i * 5.5} 81V72.5l1.2-1.5l1.2 1.5V81Z`, night ? "#6b6a74" : "#fff")).join("");
  s +=
    lsTree(121, 80, 1.08, t) +
    lsPath("M36 81q0-7 7-7q3-4 8-1q5-3 9 1q6 0 6 7Z", t[0]) +
    lsPath("M40 81q2-5 7-4q4-2 7 1q3 0 3 3Z", t[1]) +
    [44, 50, 57, 136, 142].map((x, i) => lsDisc(x, i < 3 ? 77 : 79, 0.9, ["#e4574a", "#f2b63c", "#fff"][i % 3])).join("");
  // the meter
  const cab = `M177 58H181Q184.5 58 184.5 54V43Q184.5 39.5 188 39.5H${X0 + INSIDE - 14}`;
  let dial;
  if (share == null) dial = lsLine("M162.8 58.3Q162.8 56 165 56T167.2 58.1Q167.2 59.5 165 60.7M165 63.3V63.5", "#5d6472", 1.5);
  else {
    const a = Math.PI * (1 - Math.min(share, 1)),
      at = (q) => `${lsNum(165 + q * Math.cos(a))} ${lsNum(62.5 - q * Math.sin(a))}`;
    dial = `<path d="M157.2 62.5A7.8 7.8 0 0 1 ${at(7.8)}" stroke="${WIRES[share >= 1 ? "shed" : share > 0.8 ? "limited" : "normal"]}" stroke-width="2.8" fill="none"/>${lsLine(
      [0, 1, 2, 3, 4]
        .map((i) => {
          const b = (Math.PI * i) / 4;
          return `M${lsNum(165 + 5.2 * Math.cos(b))} ${lsNum(62.5 - 5.2 * Math.sin(b))}L${lsNum(165 + 4.3 * Math.cos(b))} ${lsNum(62.5 - 4.3 * Math.sin(b))}`;
        })
        .join(""),
      EDGE,
      0.5,
    )}${lsLine(`M165 62.5L${at(6.4)}`, "#1d2330", 1.2)}${lsDisc(165, 62.5, 1.4, "#1d2330")}`;
  }
  s += `<path d="M104 57Q134 69 161 51" stroke="${C.steel}" stroke-width="1.2" fill="none"/>${known ? `<path class="flow" d="M104 57Q134 69 161 51" stroke="#f2b63c" stroke-width="1.6" fill="none" stroke-dasharray="3 5"/>` : ""}`;
  s += `${lsLine("M161 51V46", "#5c6b80", 1.5)}${lsDisc(161, 51, 1.2, "#b06a4b")}${lsRect(151.5, 78, 27, 3, C.stone, 0.5)}${lsRect(153, 48, 24, 31, C.box, 2.5)}${lsPath("M173 48h1.5q2.5 0 2.5 2.5v26q0 2.5-2.5 2.5H173Z", night ? "#aab2be" : "#dde3ea")}<rect x="153" y="48" width="24" height="31" rx="2.5" fill="none" stroke="${C.steel}" stroke-width=".9"/>${lsPath("M151 48.5L154.5 44.5H175.5L179 48.5Z", C.roof)}${lsRect(155.3, 51.5, 19.4, 13.5, "#eef2f6", 1.2, `stroke="${EDGE}" stroke-width=".5"`)}<path d="M157.2 62.5a7.8 7.8 0 0 1 15.6 0" stroke="#c3cad4" stroke-width="2.8" fill="none"/>${dial}${lsRect(157, 67, 16, 5, DARK, 0.8)}${share == null ? "" : lsLine("M160 69.5H165M167 69.5H170", "#8fe3ae", 1.2)}${lsLine("M157.5 74.5H168M157.5 76.3H165", EDGE, 0.6)}${lsPath("M172 73.2L169.8 76H171.3L170.7 77.8L173 75.1H171.5Z", "#e8a23a")}`;
  // roof: lower than the rooms are tall
  let sl = "";
  for (let i = 0; i < 4; i++) {
    const y = 17.5 + i * 4.4;
    sl += `M${lsNum(201 - i * 4.7)} ${lsNum(y + 4.4)}ROOM_H${lsNum(393 + i * 4.5)}`;
    for (let x = 206 + (i % 2) * 3.5 - i * 4; x < 392 + i * 4; x += 7) sl += `M${lsNum(x)} ${lsNum(y)}v4.4`;
  }
  s += `${lsRect(216, 5, 13, 16, "#b06a4b")}${lsRect(225, 5, 4, 16, "#94553a")}${lsLine("M216 8.5H229M216 12H229M216 15.5H229M220 5V8.5M225 8.5V12M220 12V15.5", "#8c4f36", 0.6)}${lsRect(214.5, 3, 16, 2.6, "#8c4f36", 0.6)}${lsRect(218.5, 0.5, 3, 3, "#7a4a36", 0.5)}${lsRect(223.5, 0.5, 3, 3, "#7a4a36", 0.5)}
 ${lsPath("M181 36L203 15.5H391L412 36Z", C.roof)}${lsPath("M203 15.5H391L395 19.4H199Z", C.roofL)}${lsLine(sl, C.tile, 0.5)}${lsLine("M202 15.5H392", C.eave, 2)}${lsRect(180, 35, 232, 2.6, C.steel, 1.3)}${lsRect(180, 35, 232, 0.8, "#fff", 0.4, 'opacity=".3"')}
 ${lsPath("M248 20.5H266L268.5 32.5H245.5Z", C.eave)}${lsPath("M249.5 21.8H264.5L266.5 31.3H247.5Z", C.pane)}${lsPath("M249.5 21.8H254L251 31.3H247.5Z", "#fff", 'opacity=".45"')}${lsLine("M257 21.8V31.3", C.eave, 1)}
 ${lsLine("M290 15V7M285.5 8.5H294.5M286.5 11H293.5", C.steel, 0.8)}`;
  // rooms
  const rooms = loads.map((q) => ({ ...ROOMS[q.kind], state: q.state, load: true }));
  let left = INSIDE - rooms.reduce((a, q) => a + q.w + WALL, 0);
  for (const k of FILLERS) {
    if (rooms.length >= 4 || (left < 38 && rooms.length > 1)) break;
    rooms.push({ ...ROOMS[k], state: known ? null : "unknown" });
    left -= ROOMS[k].w + WALL;
  }
  const sc = (INSIDE - WALL * (rooms.length - 1)) / rooms.reduce((a, q) => a + q.w, 0);
  let x = X0,
    inn = "",
    ov = "";
  rooms.forEach((q, i) => {
    const w = q.w * sc,
      k = Math.min(1, sc),
      dx = (w - q.w * k) / 2,
      dy = ROOM_H * (1 - k),
      dim = DIMS[q.state],
      on = !q.load || q.state === "normal" || q.state === "limited";
    inn += `<svg x="${lsNum(x)}" y="${CEILING}" width="${lsNum(w)}" height="${ROOM_H}"><rect width="100%" height="100%" fill="${q.wall[night ? 1 : 0]}"/><rect y="39" width="100%" height="3" fill="#a08a72"/><g transform="translate(${lsNum(dx)} ${lsNum(dy)}) scale(${lsNum(k)})">${q.draw(q.state ?? "normal", WIRES[q.state] ?? WIRES.normal, night, on)}</g>${dim ? `<rect width="100%" height="100%" fill="${dim[0]}" opacity="${dim[1]}"/>` : night ? '<rect width="100%" height="100%" fill="#1a1030" opacity=".08"/>' : ""}<rect width="100%" height="1.6" fill="#000" opacity=".12"/></svg>`;
    if (i) inn += lsRect(x - WALL, CEILING - 1, WALL, ROOM_H + 1, C.wall) + lsRect(x - WALL, CEILING - 1, 0.6, ROOM_H + 1, C.stone);
    if (q.load) {
      const cut = q.state === "shed" || q.state === "unknown";
      ov += `<path d="M${lsNum(x + dx + q.drop[0] * k)} 39.5V${lsNum(CEILING + dy + q.drop[1] * k)}" stroke="${WIRES[q.state]}" stroke-width="1.8" fill="none"${cut ? ' stroke-dasharray="1.5 1.5"' : ""}/><g transform="translate(${lsNum(x + w - 6.8)} 47)"><circle r="5.2" fill="${BADGES[q.state]}" stroke="#fff" stroke-width="1.1"/><path d="${SIGNS[q.state]}" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    }
    x += w + WALL;
  });
  let qu = "";
  for (let y = 40, i = 0; y < 79; y += 5, i++) qu += lsRect(186.3, y, i % 2 ? 4 : 3, 4, C.stone, 0.4) + lsRect(i % 2 ? 402.5 : 403.5, y, i % 2 ? 3.5 : 2.5, 4, C.stone, 0.4);
  s += `${lsRect(186, 37, 220, 43, C.wall)}${qu}${lsLine("M408.5 37.5V80", C.steel, 1.3)}${inn}<path d="${cab}" stroke="#232b38" stroke-width="2.2" fill="none"/>${known ? `<path class="flow" d="${cab}" stroke="#f2b63c" stroke-width="1.3" fill="none" stroke-dasharray="3 5"/>` : ""}${ov}${lsRect(185, 80, 222, 2.8, C.path, 0.4)}${lsLine("M200 80v2.8M220 80v2.8M240 80v2.8M260 80v2.8M280 80v2.8M300 80v2.8M320 80v2.8M340 80v2.8M360 80v2.8M380 80v2.8", C.stone, 0.5)}`;
  return `<svg class="scene" viewBox="${LEFT} 0 ${RIGHT - LEFT} 90" aria-hidden="true">${s}</svg>`;
};
