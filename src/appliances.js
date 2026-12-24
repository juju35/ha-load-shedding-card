// ---------------------------------------------------------------------------
// The rooms of the header's house: one per load, with its appliance; plain rooms fill the house when there are fewer
// ---------------------------------------------------------------------------

export const ROOM_H = 37;
const METAL = "#8793a3";
const BOX = `fill="#f1f4f7" stroke="${METAL}" stroke-width=".9"`;
const shade = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#c4ccd6" opacity=".6"/>`;
const lines = (d, colour = "#b5bfcb", width = 0.8) => `<path d="${d}" stroke="${colour}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
const heat = (xs, y) => xs.map((x) => `<path d="M${x} ${y}q2 1.5 0 3t0 3" stroke="#e58a2b" stroke-width="1.2" fill="none" stroke-linecap="round"/>`).join("");
// Full in the normal state, a third when limited, none otherwise.
const warmth = (state, xs, y) => heat(state === "normal" ? xs : state === "limited" ? [xs[1]] : [], y);
const tiles = lines("M0 8H36M0 16H36M8 0V8M17 8V16M26 0V8", "#ffffff", 0.5);

const windowOn = (x, night) =>
  `<rect x="${x}" y="3" width="16" height="13" fill="${night ? "#26365f" : "#bfe0f6"}" stroke="#ffffff" stroke-width="1.4"/><path d="M${x + 8} 3V16" stroke="#ffffff"/><path d="M${x - 2.5} 1.5H${x + 18.5}" stroke="#9c6b45"/><path d="M${x - 2} 2q3 8 0 16h3q1-8 0-16ZM${x + 18} 2q-3 8 0 16h-3q-1-8 0-16Z" fill="#e58a6b"/>`;
const LAMP =
  '<circle class="light" cx="9" cy="17" r="10" fill="#ffd76b" opacity=".35"/><path d="M9 35V19M5.5 35H12.5" stroke="#5b4a3c" stroke-width="1.2"/><path d="M6.5 12H11.5L14 19H4Z" fill="#ffcf63"/>';
const SOFA =
  '<path d="M24 35V25q0-5 5-5h21q5 0 5 5v10Z" fill="#c8644a"/><path d="M21 35v-7q0-3 3-3t3 3v2h25v-2q0-3 3-3t3 3v7Z" fill="#dc7a5c"/><path d="M39.5 21V30" stroke="#a94f38" stroke-width=".8"/><rect x="29" y="23" width="6" height="6" rx="1.2" fill="#ffd98a" transform="rotate(-10 32 26)"/><path d="M24 35v1.5M55 35v1.5" stroke="#5b4a3c" stroke-width="1.5"/>';
const PLANT =
  '<path d="M64 37l-1-6h7l-1 6Z" fill="#f2f0ea"/><path d="M66.5 31q-5-4-4-9q4 2 4 9q0-8 4-10q1 6-4 10" fill="#4d9a62"/>';
const DRUM = (cloth) =>
  `<rect x="5.5" y="12" width="22" height="24" rx="2" ${BOX}/>${shade(24, 13, 3, 22)}${lines("M6 17.5H27")}<circle cx="9.3" cy="14.8" r="1.1" fill="#66758a"/><rect x="16.5" y="13.7" width="8" height="2.2" rx=".6" fill="#2b3444"/><circle cx="16.5" cy="26.8" r="7" fill="#f6f8fa" stroke="${METAL}"/><circle cx="16.5" cy="26.8" r="4.8" fill="#5b7894"/><path d="M13 28q2-3.5 4-1.5t3.5-1q0 4.5-4 4.5q-2.5 0-3.5-2Z" fill="${cloth}"/>`;

// `w`: the room's own width; `drop`: where the cable reaches the appliance; `wall` by day and by night, `floor`;
// `draw(state, wire, night)`: `wire` is the colour of the state.
export const ROOMS = {
  ev: {
    w: 65,
    drop: [8, 10],
    wall: ["#dfe5ec", "#aab6c6"],
    floor: "#a8b0bb",
    draw: (_s, wire) =>
      `<path d="M36 6.5H63" stroke="#8d7355" stroke-width="1.5"/><rect x="39" y="1.5" width="7" height="5" fill="#c99a63"/><rect x="47" y="3" width="5" height="3.5" fill="#d8674f"/><path d="M8 21V26Q8 32 13 30Q16 28.5 18 27" stroke="${wire}" stroke-width="1.7" fill="none"/><rect x="3.5" y="9.5" width="9" height="12" rx="2.2" fill="#ffffff" stroke="#66758a" stroke-width=".9"/><circle cx="8" cy="15" r="2.3" fill="${wire}"/>
      <g transform="translate(16 13.5)"><path d="M1.5 18.5Q0 12.5 5.5 11.5L12 10Q17 2.5 23 2.5H31.5Q36.5 2.5 41 10Q47.5 11 47.8 15.5V18.5Q47.8 19.5 46.5 19.5H3Q1.7 19.5 1.5 18.5Z" fill="#3f7fc6"/><path d="M1.3 15H47.7V18.5Q47.7 19.5 46.5 19.5H3Q1.2 19.5 1.3 15Z" fill="#2c62a8"/><path d="M15 10Q18.5 4.5 23 4.5H25.5V10ZM27.3 4.5H31.3Q35 4.6 38 10H27.3Z" fill="#d6ecfb"/><path d="M26.4 10.5V18.5" stroke="#214e88" stroke-width=".6"/><path d="M28.5 12.5H31.5" stroke="#dcebfa"/><rect x="44.5" y="12.2" width="3" height="2.2" rx="1" fill="#fff3c4"/><rect x="1.2" y="12.6" width="2.2" height="2.6" rx=".8" fill="#e2574c"/><circle cx="12" cy="18.7" r="4.6" fill="#232a36"/><circle cx="37.5" cy="18.7" r="4.6" fill="#232a36"/><circle cx="12" cy="18.7" r="2.3" fill="#d7dde5"/><circle cx="37.5" cy="18.7" r="2.3" fill="#d7dde5"/></g>`,
  },
  water_heater: {
    w: 34,
    drop: [17.5, 5],
    wall: ["#d6ebf2", "#9cbfcc"],
    floor: "#8fb0bd",
    draw: () =>
      `${lines("M12.5 28V37", "#c9774b", 1.6)}${lines("M22.5 28V37", "#4f8fd0", 1.6)}<rect x="7.5" y="4.5" width="20" height="25" rx="6" ${BOX}/>${shade(22.5, 8, 4, 18)}${lines("M8 10.5H27M8 24H27")}<circle cx="17.5" cy="17" r="3.6" fill="#ffffff" stroke="#66758a" stroke-width=".9"/><path d="M17.5 17L19.5 15" stroke="#d64545"/>`,
  },
  heat_pump: {
    w: 72,
    drop: [31, 4],
    wall: ["#ffe9bd", "#ffd48a"],
    floor: "#b98553",
    draw: (s, _wire, night) =>
      `${windowOn(52, night)}${LAMP}${SOFA}${PLANT}<rect x="18" y="3.5" width="26" height="8.5" rx="2.5" ${BOX}/>${lines("M20.5 9.5H41.5", "#9aa5b4", 1)}${warmth(s, [23, 31, 39], 14)}`,
  },
  radiator: {
    w: 44,
    drop: [9, 20],
    wall: ["#f7e3cf", "#d9b48c"],
    floor: "#b98553",
    draw: (s, _wire, night) =>
      `${windowOn(14, night)}<rect x="7" y="20" width="30" height="13" rx="2" ${BOX}/>${lines("M12 22V31M17 22V31M22 22V31M27 22V31M32 22V31", "#b5bfcb", 1.2)}${lines("M10 33V36M34 33V36", "#8793a3", 1.2)}${warmth(s, [13, 22, 31], 13.5)}`,
  },
  dryer: {
    w: 33.5,
    drop: [16.5, 7],
    wall: ["#dcefe6", "#a9cdb9"],
    floor: "#92b3a3",
    draw: () => `${tiles}${DRUM("#f0b8a4")}<path d="M8.5 12l-1.2-5h12l-1.2 5Z" fill="#d9a866"/><path d="M8.5 7q2-4 5-2q3-2 5 2Z" fill="#ffffff"/>`,
  },
  washer: {
    w: 33.5,
    drop: [23, 12],
    wall: ["#dbeaf4", "#a3bfd2"],
    floor: "#8ea9ba",
    draw: () => `${tiles}${DRUM("#a8d4ee")}<rect x="8" y="5" width="6" height="7" rx="1" fill="#4f8fd0"/><rect x="9.2" y="7.5" width="3.6" height="2.5" fill="#ffffff"/>`,
  },
  dishwasher: {
    w: 36,
    drop: [27, 11],
    wall: ["#f1ead9", "#cbbf9f"],
    floor: "#b0a184",
    draw: () =>
      `${tiles}<rect x="2" y="11" width="32" height="2.5" rx="1" fill="#8a6748"/><rect x="6" y="13.5" width="24" height="22" ${BOX}/>${shade(26, 14, 3.5, 21)}${lines("M6.5 18.5H29.5")}${lines("M11 21.5H25", "#66758a", 1.4)}<rect x="19" y="15" width="7" height="2" rx=".6" fill="#2b3444"/><ellipse cx="12" cy="7" rx="4.5" ry="4" fill="#ffffff" stroke="#b9c3ce" stroke-width=".7"/><ellipse cx="12" cy="7" rx="2.3" ry="2" fill="#e8eef3"/><path d="M19 11V5.5h4V11Z" fill="#9fd0e6" opacity=".9"/>`,
  },
  oven: {
    w: 38,
    drop: [31, 12],
    wall: ["#fbe3d2", "#d9ab88"],
    floor: "#b08a6b",
    draw: (s) =>
      `${tiles}<path d="M12 0H26L30 5H8Z" fill="#9aa5b4"/><rect x="6" y="13" width="26" height="22.5" rx="1.5" ${BOX}/><rect x="6" y="13" width="26" height="2" fill="#2b3444"/><circle cx="11" cy="18" r="1.2" fill="#66758a"/><circle cx="15" cy="18" r="1.2" fill="#66758a"/><rect x="21" y="17" width="7" height="2.2" rx=".6" fill="#2b3444"/><rect x="9.5" y="21.5" width="19" height="10" rx="1.5" fill="${s === "normal" ? "#f0a03c" : s === "limited" ? "#b9733a" : "#39424f"}" stroke="#66758a"/>${lines("M11 27H27", "#ffffff", 0.7)}<path d="M13 13V8.5H23V13Z" fill="#c8553d"/><path d="M11 9.5H25" stroke="#8f3a28" stroke-width="1.3"/>`,
  },
  pool: {
    w: 48,
    drop: [36, 21],
    wall: ["#cfe9ee", "#93b9c2"],
    floor: "#86a7ae",
    draw: () =>
      `${lines("M0 8H11V12M21 16H29V27M44 28H48", "#4f8fd0", 2.2)}<path d="M5 32V20q0-8 9.5-8T24 20v12q0 3-3 3H8q-3 0-3-3Z" fill="#e8c46a" stroke="#b08d36" stroke-width=".9"/>${lines("M5.5 22.5H23.5", "#b08d36")}<circle cx="14.5" cy="9.5" r="3" fill="#ffffff" stroke="#66758a" stroke-width=".9"/><path d="M14.5 9.5L16 8" stroke="#d64545"/><rect x="27" y="25" width="6" height="8" rx="1" fill="#39424f"/><rect x="32" y="22" width="13" height="12" rx="3" fill="#2f7fa8"/>${lines("M36 24V32M39 24V32M42 24V32", "#1f5f80", 1)}<path d="M29 35.5H45" stroke="#39424f" stroke-width="1.5"/>`,
  },
  plug: {
    w: 34,
    drop: [10, 9],
    wall: ["#e9e4f1", "#b7aecb"],
    floor: "#a59dba",
    draw: (_s, wire) =>
      `<rect x="4.5" y="9" width="11" height="11" rx="2.5" fill="#ffffff" stroke="#8793a3" stroke-width=".9"/><circle cx="10" cy="14.5" r="3.3" fill="#dfe5ec"/><rect x="7.8" y="12.8" width="4.4" height="4" rx="1" fill="#39424f"/><path d="M10 17q0 9 6 9t5 3" stroke="${wire}" stroke-width="1.5" fill="none"/><rect x="14.5" y="22" width="16" height="13.5" rx="2" fill="#b98553"/>${lines("M15 28.5H30", "#8d6239")}<circle cx="22.5" cy="25.3" r=".9" fill="#5b4a3c"/><circle cx="22.5" cy="32" r=".9" fill="#5b4a3c"/>`,
  },
  living: { w: 72, wall: ["#ffe9bd", "#ffd48a"], floor: "#b98553", draw: (_s, _wire, night) => `${windowOn(52, night)}${LAMP}${SOFA}${PLANT}` },
  bedroom: {
    w: 50,
    wall: ["#dfe4f3", "#a5afcf"],
    floor: "#b98553",
    draw: (_s, _wire, night) =>
      `${windowOn(29, night)}<path d="M4 36V17" stroke="#8d6239" stroke-width="2.5"/><rect x="5" y="25" width="40" height="8" rx="2" fill="#ffffff"/><path d="M16 25H43q2 0 2 2v6H16Z" fill="#6f8fd0"/><rect x="6" y="21.5" width="10" height="5" rx="2" fill="#eef1f6"/><path d="M44 33V36M6 33V36" stroke="#8d6239" stroke-width="1.8"/>`,
  },
  study: {
    w: 40,
    wall: ["#e4eddc", "#aebf9c"],
    floor: "#b98553",
    draw: () =>
      '<rect x="4" y="5" width="15" height="31" fill="#9c6b45"/><path d="M5.5 14H17.5M5.5 24H17.5" stroke="#7a5233" stroke-width="1.2"/><path d="M6.5 13V7.5M8.5 13V8.5M10.5 13V7M7 23V17M9.5 23V18M14 23V16.5" stroke="#d8674f" stroke-width="1.7"/><path d="M13 13V8M15.5 13V7.5M11.5 23V17.5M7 34V28M10 34V27.5" stroke="#4f8fd0" stroke-width="1.7"/><path d="M22 24H38M24 24V36M36 24V36" stroke="#8d6239" stroke-width="1.7"/><rect x="25" y="14.5" width="11" height="7.5" rx="1" fill="#39424f"/><rect x="26" y="15.5" width="9" height="5.5" fill="#9fd0e6"/><path d="M30.5 22V24" stroke="#39424f"/>',
  },
};
export const FILLERS = ["living", "study", "bedroom", "living"];
