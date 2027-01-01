// Mock homes for the screenshots and the tests, on a fixed clock (NOW): the loads of a House Rules rule, or loads
// written in the options for another coordinator.
export const NOW = Date.parse("2026-01-20T18:12:00Z");
const MIN = 60000;
const iso = (min) => new Date(NOW - min * MIN).toISOString();
const ts = (min) => (NOW - min * MIN) / 1000;

// [entity, name, power]
const RULE_LOADS = [
  ["switch.ev_charger", "EV charger", 7200],
  ["switch.water_heater", "Water heater", 2200],
  ["climate.heat_pump", "Heat pump", 1400],
  ["switch.tumble_dryer", "Tumble dryer", 2100],
];

// `state`: "shed" (two loads cut, the last one about to come back), "normal", "forced" (a red day), "unavailable".
export const mockHass = ({ dark = false, state = "shed" } = {}) => {
  const states = {};
  const entities = {};
  const add = (id, value, attributes = {}, changed = 90, device_id = null) => {
    states[id] = { entity_id: id, state: String(value), attributes, last_changed: iso(changed), last_updated: iso(0) };
    entities[id] = { entity_id: id, device_id };
  };
  const cut = state === "shed" ? ["switch.ev_charger", "switch.water_heater"] : state === "forced" ? RULE_LOADS.map(([id]) => id) : [];
  const at = { "switch.ev_charger": 25, "switch.water_heater": 23, "climate.heat_pump": 22, "switch.tumble_dryer": 21 };
  for (const [id, name, power] of RULE_LOADS) {
    add(id, cut.includes(id) ? "off" : "on", { friendly_name: name }, 90, name);
    add(`sensor.${id.split(".")[1]}_power`, cut.includes(id) ? 0 : power, { friendly_name: `${name} power`, device_class: "power", unit_of_measurement: "W" }, 5, name);
  }
  const events = [
    { ts: ts(110), action: "shed", entity_id: "switch.ev_charger", house: 9300 },
    { ts: ts(80), action: "restored", entity_id: "switch.ev_charger", house: 6900, off_for: 1800 },
    ...cut.map((id) => ({ ts: ts(at[id]), action: "shed", entity_id: id, house: 9400 })),
  ];
  if (state === "unavailable") add("sensor.load_shedding_state", "unavailable");
  else
    add("sensor.load_shedding_state", cut.length ? "active" : "armed", {
      friendly_name: "Load shedding", rule_id: "load_shedding", rule_type: "load_shedding", dry_run: false, snoozed_until: null,
      power: state === "normal" ? 5200 : 7300, max_power: 9000, restore_below: 7500, unit: "VA", loads: RULE_LOADS.map(([id]) => id),
      shed: cut, shed_info: Object.fromEntries(cut.map((id) => [id, { at: ts(at[id]) }])), kept: [], forced: state === "forced", today: { events: state === "normal" ? [] : events },
    });

  // Another coordinator: a state, a reason, a delay… for each load.
  add("sensor.house_power", 7.8, { unit_of_measurement: "kVA", device_class: "apparent_power" });
  add("sensor.old_power", 5200, { friendly_name: "House power", unit_of_measurement: "VA", device_class: "apparent_power" });
  states["sensor.old_power"].last_updated = iso(38);
  add("sensor.wallbox_status", "suspended", { friendly_name: "Wallbox status", reason: "Subscribed power exceeded" }, 25);
  add("sensor.wallbox_power", 0, { unit_of_measurement: "W", device_class: "power" });
  add("sensor.wallbox_resume", new Date(NOW + 13 * MIN).toISOString(), { device_class: "timestamp" });
  add("sensor.boiler_status", "pending", { friendly_name: "Water heater", reason: "Subscribed power exceeded" }, 3);
  add("sensor.boiler_power", 0, { unit_of_measurement: "W", device_class: "power" });
  add("sensor.boiler_delay", 3, { unit_of_measurement: "min" });
  add("sensor.heat_pump_status", "limited", { friendly_name: "Heat pump" }, 27);
  add("sensor.heat_pump_draw", 1.2, { unit_of_measurement: "kW", device_class: "power" });
  add("number.heat_pump_cap", 1.5, { unit_of_measurement: "kW" });
  add("sensor.dryer_status", "normal", { friendly_name: "Tumble dryer" }, 115);
  add("sensor.dryer_power", 2100, { unit_of_measurement: "W", device_class: "power" });
  add("input_boolean.dryer_override", "on", {}, 40);
  add("input_datetime.dryer_override_until", "2026-01-20 21:00:00", { has_date: true, has_time: true, timestamp: (NOW + 108 * MIN) / 1000 });
  add("sensor.pool_status", "unavailable");
  // Four groups with a limit of their own, three of them called by the grid operator.
  for (const [key, signal, power, min] of [["heat_pump", "on", 3600, 34], ["wallbox", "on", 4100, 34], ["battery", "on", 5200, 1], ["ac", "off", 900, 400]]) {
    add(`binary_sensor.grid_signal_${key}`, signal, {}, min);
    add(`sensor.grid_power_${key}`, power, { unit_of_measurement: "W", device_class: "power" });
  }
  const row = (min, s) => ({ s, lu: ts(min) });
  const rows = {
    "sensor.wallbox_status": [row(300, "normal"), row(25, "suspended")],
    "sensor.boiler_status": [row(300, "normal"), row(23, "suspended"), row(3, "pending")],
    "sensor.heat_pump_status": [row(300, "normal"), row(27, "limited")],
    "sensor.dryer_status": [row(300, "unavailable"), row(115, "normal")],
    "sensor.pool_status": [row(300, "unavailable")],
  };
  return {
    language: "en",
    locale: { language: "en", number_format: "language", time_format: "24" },
    themes: { darkMode: dark },
    config: { time_zone: "Europe/Paris" },
    states,
    entities,
    callWS: async (msg) => {
      if (msg.type === "history/history_during_period") return Object.fromEntries(msg.entity_ids.filter((id) => rows[id]).map((id) => [id, rows[id]]));
      throw { code: "unknown_command", message: `${msg.type} unknown` };
    },
  };
};
