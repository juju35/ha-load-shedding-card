// ---------------------------------------------------------------------------
// The loads of a House Rules `load_shedding` rule, from the attributes of its state sensor
// ---------------------------------------------------------------------------
import { num } from "./helpers.js";
import { kindOf, powerOf, timeOf } from "./references.js";

// The state sensors of the rules the cards show: load shedding, and the dimming the grid operator asks for.
export const rulesOf = (hass) => Object.keys(hass.states || {}).filter((id) => id.startsWith("sensor.") && isRule(hass.states[id]));

const listed = (list) => Array.isArray(list) && list.length > 0;
const isShedding = (st) => st?.attributes?.rule_type === "load_shedding" && listed(st.attributes.loads);
const isDimming = (st) => st?.attributes?.rule_type === "grid_dimming" && listed(st.attributes.groups);
const isRule = (st) => isShedding(st) || isDimming(st);

// The rule's sensor: the one of the options, else the first one found (a load shedding rule that watches a limit first).
export const findRule = (hass, config, before = null) => {
  if (config.entity) return config.entity;
  // The one found before stays, unavailable included, rather than another rule in its place; the states are not searched
  // again on each of their changes.
  if (before && hass.states?.[before]) return before;
  const rules = rulesOf(hass);
  return rules.find((id) => hass.states[id].attributes.max_power) ?? rules.find((id) => isShedding(hass.states[id])) ?? rules[0] ?? null;
};

// The sensors of each device, listed once per registry: Home Assistant gives a new object when it changes.
const registries = new WeakMap();
const sensorsOf = (entities, device) => {
  if (!registries.has(entities)) {
    const devices = new Map();
    for (const e of Object.values(entities)) if (e.device_id && e.entity_id.startsWith("sensor.")) devices.set(e.device_id, [...(devices.get(e.device_id) ?? []), e.entity_id]);
    registries.set(entities, devices);
  }
  return registries.get(entities).get(device) ?? [];
};

// The power sensor of a load's device, as House Rules looks for it.
export const devicePower = (hass, entity) => {
  const device = hass.entities?.[entity]?.device_id;
  if (!device) return null;
  return sensorsOf(hass.entities, device).find((id) => ["power", "apparent_power"].includes(hass.states?.[id]?.attributes?.device_class)) ?? null;
};

const isShed = (event) => event?.action === "shed" || event?.action === "paused";

// Why a load was shed, only from what the rule says: the period of its `during` option, or the power it noted in its
// journal when it cut the load, above its limit.
const reasonOf = (a, entity) => {
  if (a.forced === true) return { key: "r_period" };
  const event = (a.today?.events || []).filter((e) => e.entity_id === entity && isShed(e)).at(-1);
  const max = num(a.max_power);
  return event && max !== null && num(event.house) !== null && event.house > max ? { over: max, measured: event.house } : null;
};

// The rule paused, off or in dry run, said among the overrides.
const pausesOf = (st, now) => {
  const a = st.attributes;
  const until = timeOf(st.state === "backoff" ? a.backoff_until : a.snoozed_until);
  const out = a.dry_run === true ? [{ key: "o_dry" }] : [];
  if (st.state === "disabled") out.push({ key: "o_off" });
  else if (["snoozed", "backoff"].includes(st.state) || a.blocked_by === "master") out.push({ key: "o_paused", until: until > now ? until : null });
  return out;
};

// A rule that dims groups of appliances on the signal of the grid operator: each with its own signal, power and limit.
const dimmingOf = (id, st, now) => {
  const a = st.attributes;
  const loads = a.groups.map((g, i) => {
    // Given back before the end of the signal (cancelled, or its longest time reached): no limit holds it any more.
    if (g.state === "released") g = { ...g, signal: false };
    const signal = g.signal === null || g.signal === undefined ? null : g.signal === true;
    const load = { id: `${i}-${g.name}`, name: g.name, kind: kindOf(g.kind, g.name, g.command), priority: null, power: num(g.power), limit: num(g.limit), info: g.power_entity ?? id, state: signal === null ? "unknown" : signal ? "limited" : "normal" };
    if (!signal) return load;
    const ends = timeOf(g.ends);
    return { ...load, since: timeOf(g.since), delay: ends > now ? ends - now : null };
  });
  return { id, known: true, dimming: true, loads, overrides: pausesOf(st, now), power: null, limit: null, restore: null, unit: "W", updated: timeOf(st.last_updated), rule: a };
};

export const ruleOf = (hass, id, now) => {
  const st = hass.states?.[id];
  if (!st || st.state === "unavailable" || !isRule(st)) return { id, known: false, loads: [], overrides: [] };
  if (isDimming(st)) return dimmingOf(id, st, now);
  const a = st.attributes;
  const power = num(a.power);
  const restore = num(a.restore_below);
  const shed = a.shed || [];
  // Paused, stepping back, stopped by a condition or by the master switch, the rule gives nothing back.
  const acts = !a.blocked_by && !["disabled", "snoozed", "backoff"].includes(st.state);
  const loads = a.loads.map((entity, i) => {
    const own = hass.states?.[entity];
    const name = own?.attributes?.friendly_name || entity;
    const sensor = devicePower(hass, entity);
    const load = { id: entity, name, kind: kindOf(null, name, entity), priority: i + 1, power: powerOf(hass, sensor), info: sensor ?? id, state: "normal" };
    if ((a.kept || []).includes(entity)) load.override = { until: null, key: "o_kept" };
    if (!shed.includes(entity)) return own && own.state !== "unavailable" ? load : { ...load, state: "unknown" };
    const since = timeOf(a.shed_info?.[entity]?.at);
    // The last load cut comes back first, once the house draws less than the limit it is given back under.
    const next = acts && a.forced !== true && shed.at(-1) === entity && power !== null && restore !== null && power < restore;
    const resume = a.forced === true ? { key: "end_period" } : restore !== null ? { under: restore } : null;
    return { ...load, state: next ? "waiting" : "shed", met: next, since, reason: reasonOf(a, entity), resume };
  });
  const overrides = [...pausesOf(st, now), ...loads.filter((l) => l.override).map((l) => ({ name: l.name, ...l.override }))];
  return { id, known: true, loads, overrides, power, limit: num(a.max_power), restore, unit: a.unit === "VA" ? "VA" : "W", updated: timeOf(st.last_updated), rule: a };
};

// The day's journal keeps this many lines: when it is full, what came before its first line is not known.
const JOURNAL = 40;

// What a load went through since `from`, from the rule's journal of the day: [{ from, to, state }]. Before midnight, or
// before a full journal's first line, nothing is known.
export const journalOf = (a, load, from, now, midnight) => {
  const events = a.today?.events || [];
  const start = Math.max(from, midnight, events.length >= JOURNAL ? events[0].ts * 1000 : 0);
  const mine = events.filter((e) => e.entity_id === load.id);
  const out = start > from ? [{ from, to: start, state: "unknown" }] : [];
  let at = start;
  // Off when the day's first line gives it back. Cut without a line, it is off since the time the rule says.
  let state = mine.length ? (mine[0].action === "restored" ? "shed" : "normal") : load.since || load.state === "unknown" ? "unknown" : "normal";
  if (!mine.length && load.since) {
    if (load.since > at) out.push({ from: at, to: load.since, state });
    at = Math.max(at, load.since);
    state = "shed";
  }
  for (const e of mine) {
    const ts = e.ts * 1000;
    if (ts > at) {
      out.push({ from: at, to: ts, state });
      at = ts;
    }
    state = isShed(e) ? "shed" : "normal";
  }
  if (now > at) out.push({ from: at, to: now, state });
  return out;
};

// What a group went through since `from`, from the signals the dimming rule lists: [{ name, start, end }], `end` null
// while it lasts. Nothing is known before `signals_from`.
export const signalsOf = (a, load, from, now) => {
  const start = Math.max(from, timeOf(a.signals_from) ?? now);
  const out = start > from ? [{ from, to: start, state: "unknown" }] : [];
  let at = start;
  for (const s of (a.signals || []).filter((x) => x.name === load.name).sort((x, y) => x.start - y.start)) {
    const [begin, end] = [Math.max(at, timeOf(s.start)), Math.min(now, timeOf(s.end) ?? now)];
    if (end <= begin) continue;
    if (begin > at) out.push({ from: at, to: begin, state: "normal" });
    out.push({ from: begin, to: end, state: "limited" });
    at = end;
  }
  if (now > at) out.push({ from: at, to: now, state: "normal" });
  return out;
};
