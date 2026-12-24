// ---------------------------------------------------------------------------
// The header's scene: the grid's pylons, the meter with its needle, and the house in section, a room per load
// ---------------------------------------------------------------------------
import { FILLERS, ROOM_H, ROOMS } from "./appliances.js";

// The house and its meter stand in the last 262 px of a 412 × 90 drawing; the landscape goes on at its left, far enough
// for the widest cards. The ground is 10 px high. No SVG ids: several cards share a page safely.
export const LEFT = -1200;
export const RIGHT = 412;

// The colours of a state, for the wires and the badges.
export const WIRES = { normal: "#2fae66", limited: "#e08a00", shed: "#d64545", waiting: "#3f86e0", unknown: "#8a93a1" };
const BADGES = { normal: "#1f7a45", limited: "#a86200", shed: "#c23636", waiting: "#2560ad", unknown: "#5d6472" };
const SIGNS = { normal: "M-2.2 .2L-.6 1.9L2.3 -1.7", limited: "M0 -2.4V2.2M-2 .4L0 2.4L2 .4", shed: "M-1.3 -2V2M1.3 -2V2", waiting: "M0 -2.3V.2L1.7 1.3", unknown: "M-1.5 -1.2Q-1.5 -2.7 0 -2.7T1.5 -1.3Q1.5 -.4 0 .5M0 2.5V2.6" };
// A room's light goes with its load: full, lowered, off, bluish, greyed.
const DIMS = { limited: ["#2a1c05", 0.2], shed: ["#0d1630", 0.56], waiting: ["#14306b", 0.32], unknown: ["#79818d", 0.55] };

const DAY = { sky: ["#a9d3f2", "#fdeed6"], hills: ["#c3d8c4", "#a3c49c", "#84ad7c"], roof: "#54627a", eave: "#3b4759", tile: "#3f4c61", wall: "#f3e7d5", stone: "#c9b79e", steel: "#66758a", ground: "#5d8452", path: "#d8c9b0", tree: ["#5f9160", "#79aa74"], pane: "#cfe8fa", box: "#ffffff" };
const NIGHT = { sky: ["#0f1938", "#3a4270"], hills: ["#2b3a5c", "#22314c", "#1b283d"], roof: "#303b4d", eave: "#1e2734", tile: "#232d3c", wall: "#8d8371", stone: "#6b6254", steel: "#7686a2", ground: "#1c2d26", path: "#4b4a4a", tree: ["#1f3b35", "#2a4a40"], pane: "#ffd98a", box: "#d9dee6" };
export const skyOf = (night) => (night ? NIGHT : DAY).sky;

const f1 = (n) => String(Math.round(n * 10) / 10);

const pylon = (x, y, h, k, steel) => {
  const w = h * 0.2;
  const t = y - h;
  const p = (dx, dy) => `${f1(x + dx)} ${f1(dy)}`;
  return `<g stroke="${steel}" fill="none" stroke-width="${f1(1.3 * k)}" stroke-linecap="round"><path d="M${p(-w, y)}L${p(-1.5 * k, t + h * 0.3)}L${p(0, t)}L${p(1.5 * k, t + h * 0.3)}L${p(w, y)}"/><path stroke-width=".7" d="M${p(-w * 0.85, y - h * 0.12)}L${p(w * 0.55, y - h * 0.36)}M${p(w * 0.85, y - h * 0.12)}L${p(-w * 0.55, y - h * 0.36)}M${p(-w * 0.55, y - h * 0.36)}L${p(w * 0.3, y - h * 0.58)}M${p(w * 0.55, y - h * 0.36)}L${p(-w * 0.3, y - h * 0.58)}"/><path d="M${p(-h * 0.26, t + h * 0.3)}H${f1(x + h * 0.26)}M${p(-h * 0.18, t + h * 0.13)}H${f1(x + h * 0.18)}"/></g>`;
};

const landscape = (c, night) => {
  // Hills that repeat every 400 px.
  const hill = (y, a, b, colour) => {
    let d = `M${LEFT} ${y}`;
    for (let x = LEFT; x < RIGHT; x += 400) d += `q100 ${-a} 200 ${-b}t200 ${b}`;
    return `<path d="${d}V82H${LEFT}Z" fill="${colour}"/>`;
  };
  let out = "";
  if (night) {
    for (let x = LEFT; x < 300; x += 47) out += `<circle cx="${x + ((x * x) % 29)}" cy="${2 + (Math.abs(x * 7) % 5)}" r="${x % 2 ? 0.8 : 0.6}" fill="#eef3ff"/>`;
    out += `<path d="M181 9A6 6 0 1 0 184 19A5.2 5.2 0 0 1 181 9Z" fill="#f3efd9"/>`;
  } else
    out += '<circle cx="179" cy="15" r="11" fill="#ffe7a3" opacity=".55"/><circle cx="179" cy="15" r="6.5" fill="#ffd873"/><path d="M244 11q1-5 6-4q3-5 8-2q6-1 6 4q4 0 4 3h-26q-1-1 2-1Z" fill="#ffffff" opacity=".85"/>';
  out += hill(61, 14, 6, c.hills[0]) + hill(68, 12, 4, c.hills[1]) + hill(75, 8, 2, c.hills[2]);
  // The line of pylons, on past the left edge of the widest card.
  let wires = "";
  for (let x = 30 - 150; x > LEFT; x -= 150) {
    out += pylon(x, 80, 30, 1, c.steel);
    wires += `M${x + 8} 59Q${x + 75} 66 ${x + 142} 57`;
  }
  out += pylon(98, 72, 20, 0.75, c.steel) + pylon(30, 80, 33, 1, c.steel);
  out += `<path d="${wires}M38.5 57Q71 64 103 58M21.5 57Q57 65 93 58" stroke="${c.steel}" stroke-width=".8" fill="none"/>`;
  out += `<path d="M131 80V66" stroke="#7a5a3e" stroke-width="2.5"/><circle cx="131" cy="61" r="8" fill="${c.tree[0]}"/><circle cx="126" cy="65" r="5.5" fill="${c.tree[0]}"/><circle cx="134" cy="58" r="5" fill="${c.tree[1]}"/>`;
  return `${out}<path d="M48 80q0-7 7-7q3-4 8-1q5-3 9 1q6 0 6 7Z" fill="${c.tree[0]}"/><path d="M52 80q2-5 7-4q4-2 7 1q3 0 3 3Z" fill="${c.tree[1]}"/>`;
};

// The meter: its arc is filled up to the power drawn, its needle there; a question mark when it is not known.
const meter = (share, c) => {
  let dial = '<path d="M162.8 57.8Q162.8 55.5 165 55.5T167.2 57.6Q167.2 59 165 60.2M165 63V63.2" stroke="#5d6472" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  if (share !== null) {
    const a = Math.PI * (1 - Math.max(0, Math.min(share, 1)));
    const at = (r) => `${f1(165 + r * Math.cos(a))} ${f1(62 - r * Math.sin(a))}`;
    dial = `${share > 0 ? `<path d="M157 62A8 8 0 0 1 ${at(8)}" stroke="${WIRES[share >= 1 ? "shed" : share > 0.8 ? "limited" : "normal"]}" stroke-width="3" fill="none"/>` : ""}<path d="M165 62L${at(6)}" stroke="#1d2330" stroke-width="1.3" stroke-linecap="round"/><circle cx="165" cy="62" r="1.4" fill="#1d2330"/>`;
  }
  return `<rect x="153" y="48" width="24" height="32" rx="2.5" fill="${c.box}" stroke="${c.steel}"/><path d="M151.5 48L155 44.5H175L178.5 48Z" fill="${c.roof}"/><path d="M157 62a8 8 0 0 1 16 0" stroke="#c3cad4" stroke-width="3" fill="none"/>${dial}<rect x="158" y="67" width="14" height="5" rx="1" fill="#2b3444"/><path d="M160 69.5H165M167 69.5H170" stroke="#8fe3ae" stroke-width="1.2"/><path d="M159 76H171" stroke="#b3bbc6"/>`;
};

const roof = (c) => {
  let slates = "";
  for (let i = 0; i < 5; i++) {
    const y = 21.4 + i * 4;
    slates += `M${f1(196 - i * 3.2)} ${f1(y)}H${f1(394 + i * 3.6)}`;
    for (let x = 200 + (i % 2) * 4; x < 392; x += 8) slates += `M${x} ${f1(y)}v4`;
  }
  return `<path d="M218 22V9H229V22Z" fill="#b06a4b"/><path d="M218 13H229M218 17H229M223 9V13M221 13V17M226 17V22" stroke="#8c4f36" stroke-width=".6"/><rect x="216" y="7" width="15" height="3" rx=".8" fill="#8c4f36"/>
    <path d="M181 40L199 18H391L411 40Z" fill="${c.roof}"/><path d="${slates}" stroke="${c.tile}" stroke-width=".5" fill="none"/><path d="M198 18H392" stroke="${c.eave}" stroke-width="2"/>
    <path d="M250 23H267L269 35H248Z" fill="${c.eave}"/><path d="M251.5 24.5H265.5L267 33.5H250Z" fill="${c.pane}"/><path d="M258.5 24.5V33.5" stroke="${c.eave}"/><rect x="180" y="39" width="232" height="2.6" rx="1.3" fill="${c.steel}"/>`;
};

const badge = (x, y, state) =>
  `<g transform="translate(${f1(x)} ${y})"><circle r="5.2" fill="${BADGES[state]}" stroke="#ffffff" stroke-width="1.1"/><path d="${SIGNS[state]}" stroke="#ffffff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const X0 = 190;
const INSIDE = 212;
const WALL = 2.7;

// `loads`: up to four { kind, state }; `share`: the power drawn over the limit, null when either is not known; `known`:
// false when the coordinator says nothing.
export const sceneSvg = ({ loads, share, known }, night) => {
  const c = night ? NIGHT : DAY;
  const rooms = loads.map((l) => ({ ...ROOMS[l.kind], state: l.state, load: true }));
  // Plain rooms fill the house, two rooms at least.
  let room = INSIDE - rooms.reduce((s, r) => s + r.w + WALL, 0);
  for (const kind of FILLERS) {
    if (rooms.length >= 4 || (room < 36 && rooms.length > 1)) break;
    rooms.push({ ...ROOMS[kind], state: known ? null : "unknown" });
    room -= ROOMS[kind].w + WALL;
  }
  const scale = (INSIDE - WALL * (rooms.length - 1)) / rooms.reduce((s, r) => s + r.w, 0);
  let x = X0;
  let inside = "";
  let over = "";
  rooms.forEach((r, i) => {
    const w = r.w * scale;
    // A room too narrow for its appliance shows it smaller, a larger one keeps it in the middle.
    const k = Math.min(1, scale);
    const dx = (w - r.w * k) / 2;
    const dy = ROOM_H * (1 - k);
    const dim = DIMS[r.state];
    inside += `<svg x="${f1(x)}" y="43" width="${f1(w)}" height="${ROOM_H}"><rect width="100%" height="100%" fill="${r.wall[night ? 1 : 0]}"/><rect y="34.5" width="100%" height="2.5" fill="${r.floor}"/><g transform="translate(${f1(dx)} ${f1(dy)}) scale(${Math.round(k * 1000) / 1000})">${r.draw(r.state ?? "normal", WIRES[r.state] ?? WIRES.normal, night)}</g>${dim ? `<rect width="100%" height="100%" fill="${dim[0]}" opacity="${dim[1]}"/>` : ""}</svg>`;
    if (i) inside += `<rect x="${f1(x - WALL)}" y="42" width="${WALL}" height="38" fill="${c.wall}"/>`;
    if (r.load) {
      const cut = r.state === "shed" || r.state === "unknown";
      over += `<path d="M${f1(x + dx + r.drop[0] * k)} 44.5V${f1(43 + dy + r.drop[1] * k)}" stroke="${WIRES[r.state]}" stroke-width="2" fill="none"${cut ? ' stroke-dasharray="1.5 1.5"' : ""}/>${badge(x + w - 7.5, 52, r.state)}`;
    }
    x += w + WALL;
  });
  const cable = `M177 58H183Q186 58 186 54V48Q186 44.5 190 44.5H${f1(X0 + INSIDE - 14)}`;
  const current = known ? `<path class="flow" d="M103 58Q134 68 163 53" stroke="#f2b63c" stroke-width="1.8" fill="none" stroke-dasharray="3 5"/>` : "";
  let quoins = "";
  for (let y = 47; y < 80; y += 7) quoins += `M186 ${y}H190M402 ${y}H406`;
  return `<svg class="scene" viewBox="${LEFT} 0 ${RIGHT - LEFT} 90" aria-hidden="true">${landscape(c, night)}<path d="M103 58Q134 68 163 53" stroke="${c.steel}" stroke-width="1.2" fill="none"/>${current}<rect x="${LEFT}" y="80" width="${RIGHT - LEFT}" height="10" fill="${c.ground}"/>
    ${meter(share, c)}${roof(c)}<rect x="186" y="41.5" width="220" height="38.5" fill="${c.wall}"/><path d="${quoins}" stroke="${c.stone}"/>${inside}
    <path d="${cable}" stroke="#232b38" stroke-width="2.2" fill="none"/>${known ? `<path class="flow" d="${cable}" stroke="#f2b63c" stroke-width="1.3" fill="none" stroke-dasharray="3 5"/>` : ""}${over}<path d="M186 80H406V82.5H186Z" fill="${c.path}"/></svg>`;
};
