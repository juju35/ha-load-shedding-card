// Every capture of screenshots/: the stills (stills.mjs) and the GIFs (animations.mjs), each with its dark twin. The
// screenshots test reads it to flag a file of screenshots/ that no script produces any more.
// A light shot and its dark twin, both in English.
const pair = (file, extra = {}) => [
  { file, theme: "light", ...extra },
  { file: `${file}-dark`, theme: "dark", ...extra },
];

export const FULL = 480;
export const MINI = 412;

// Loads written in the options: every state, an override, a load whose data is missing.
export const WRITTEN = {
  power: "sensor.house_power",
  limit: 9000,
  restore_below: 7500,
  loads: [
    { name: "EV charger", state: "sensor.wallbox_status", power: "sensor.wallbox_power", reason: "sensor.wallbox_status.reason", resume: "Under 7.5 kVA for 5 min", resume_at: "sensor.wallbox_resume" },
    { state: "sensor.boiler_status", power: "sensor.boiler_power", reason: "sensor.boiler_status.reason", resume: "Minimum time off", delay: "sensor.boiler_delay" },
    { state: "sensor.heat_pump_status", power: "sensor.heat_pump_draw", cap: "number.heat_pump_cap", reason: "sensor.heat_pump_status.reason" },
    { state: "sensor.dryer_status", power: "sensor.dryer_power", override: "input_boolean.dryer_override", override_until: "input_datetime.dryer_override_until" },
    { name: "Pool pump", state: "sensor.pool_status", priority: "sensor.pool_priority" },
  ],
};

// Loads with a limit of their own, on the signal of the grid operator.
const group = (name, key, limit = 4200) => ({ name, state: `binary_sensor.grid_signal_${key}`, states: { limited: "on", normal: "off" }, power: `sensor.grid_power_${key}`, limit, reason: "Grid operator signal" });
export const LIMITS = {
  title: "Grid dimming",
  show_order: false,
  loads: [group("Heat pump", "heat_pump", 4800), group("Wallbox", "wallbox"), group("Battery", "battery"), group("Air conditioning", "ac")],
};

const card = (file, extra = {}) => pair(file, { tag: "load-shedding-card", config: {}, ...extra });
const mini = (file, extra = {}) => pair(file, { tag: "load-shedding-mini-card", config: {}, width: MINI, ...extra });
const FOLD = ['[data-action="fold"]'];
export const SHOTS = [
  // Every state, from loads written in the options, and the timeline unfolded.
  ...card("card", { config: WRITTEN }),
  ...card("card-timeline", { config: WRITTEN, clicks: FOLD }),
  // A House Rules rule: two loads shed, and nothing shed.
  ...card("card-house-rules", {}),
  ...card("card-normal", { hass: { state: "normal" } }),
  // The power of the house received too long ago.
  ...card("card-old-reading", { config: { ...WRITTEN, power: "sensor.old_power", power_max_age: 900, show_timeline: false } }),
  // Without the illustration.
  ...card("card-classic", { config: { illustration: false } }),
  // Loads with their own limit, in a list and in a grid.
  ...card("card-limits", { config: LIMITS }),
  ...card("card-limits-grid", { config: { ...LIMITS, layout: "grid", show_timeline: false } }),
  // The mini card in each state.
  ...mini("mini-card", { config: WRITTEN }),
  ...mini("mini-card-normal", { hass: { state: "normal" } }),
  ...mini("mini-card-shed", { hass: { state: "forced" } }),
  ...mini("mini-card-unknown", { config: { entity: "sensor.load_shedding_state" }, hass: { state: "unavailable" } }),
];

export const GIFS = [
  // The current flows from the grid to the loads served; a load shed is dark, its cable cut.
  { name: "banner", tag: "load-shedding-card", width: 480, banner: true, config: WRITTEN },
  { name: "banner-normal", tag: "load-shedding-card", width: 480, banner: true, config: {}, hass: { state: "normal" } },
];
