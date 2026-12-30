// ---------------------------------------------------------------------------
// The loads written in the options, whatever the coordinator behind their entities
// ---------------------------------------------------------------------------
import { num } from "./helpers.js";
import { capOf, delayOf, entityOf, kindOf, powerOf, powerUnit, readRef, timeAt, timeOf } from "./references.js";

export const STATES = ["shed", "waiting", "limited", "normal"];
// The states a coordinator says in these words are understood as they are; the others are given with `states`.
const SAID = {
  normal: ["normal", "ok", "allowed", "running"],
  limited: ["limited", "throttled", "reduced"],
  shed: ["shed", "suspended", "paused", "shedded"],
  waiting: ["waiting", "pending", "resuming", "waiting_to_resume"],
};
// YAML reads on and off as true and false.
const word = (v) => (v === true ? "on" : v === false ? "off" : String(v).trim().toLowerCase());

export const stateOf = (value, states) => {
  if (value === null || value === undefined) return "unknown";
  const own = STATES.find((s) => [states?.[s] ?? []].flat().some((v) => word(v) === word(value)));
  return own ?? STATES.find((s) => SAID[s].includes(word(value))) ?? "unknown";
};

// A text of the coordinator, null when it gives none.
const text = (hass, ref) => {
  const { value } = readRef(hass, ref);
  return value === null ? null : { text: String(value) };
};

const OVERRIDDEN = ["on", "true", "yes", "manual", "override", "active"];

// What a click may open: a sensor, whose details hold no control.
const READINGS = /^(sensor|binary_sensor)\./;

// The power a load may draw while it is limited; none when it cannot be compared with what it draws (kW and kVA).
const limitOf = (hass, x) => {
  const [drawn, max] = [powerUnit(hass, x.power), powerUnit(hass, x.limit)];
  return drawn && max && drawn !== max ? null : powerOf(hass, x.limit);
};

const loadOf = (hass, x, i, now) => {
  const { value, st } = readRef(hass, x.state);
  const main = x.entity || entityOf(x.state) || entityOf(x.power);
  const name = x.name || hass.states?.[main]?.attributes?.friendly_name || main || String(i + 1);
  const state = stateOf(value, x.states);
  const priority = x.priority === undefined ? i + 1 : num(readRef(hass, x.priority).value);
  const load = { id: `${i}-${main ?? name}`, name, kind: kindOf(x.kind, name, x.entity || main), priority, power: powerOf(hass, x.power), limit: limitOf(hass, x), info: [x.power, x.state].map(entityOf).find((id) => READINGS.test(id)) ?? null, state, ref: x.state, states: x.states };
  if (x.override !== undefined && OVERRIDDEN.includes(word(readRef(hass, x.override).value))) {
    const until = timeAt(hass, x.override_until, now);
    load.override = { key: "o_manual", until: until > now ? until : null };
  }
  // last_changed is when the state changed: an attribute has no such time.
  load.changed = x.state === entityOf(x.state) ? timeOf(st?.last_changed) : null;
  if (state === "limited") load.cap = capOf(hass, x.cap);
  if (state === "normal" || state === "unknown") return load;
  const at = timeAt(hass, x.resume_at, now);
  return { ...load, since: x.since === undefined ? load.changed : timeAt(hass, x.since, now), reason: text(hass, x.reason), resume: text(hass, x.resume), resumeAt: at > now ? at : null, delay: delayOf(hass, x.delay, now) };
};

export const overridesOf = (loads) => loads.filter((l) => l.override).map((l) => ({ name: l.name, ...l.override }));

export const writtenOf = (hass, config, now) => {
  const loads = config.loads
    .filter((x) => x && typeof x === "object")
    .map((x, i) => loadOf(hass, x, i, now))
    .sort((a, b) => (a.priority ?? Number.POSITIVE_INFINITY) - (b.priority ?? Number.POSITIVE_INFINITY) || 0);
  // A number without a unit is in the unit of the others.
  const [own, max, under] = [config.power, config.limit, config.restore_below].map((ref) => powerUnit(hass, ref));
  const unit = own ?? max ?? under ?? "W";
  const limitUnit = max ?? unit;
  const updated = config.loads.map((x) => timeOf(hass.states?.[entityOf(x?.state)]?.last_updated)).filter(Boolean);
  return {
    known: loads.some((l) => l.state !== "unknown"),
    loads,
    overrides: overridesOf(loads),
    power: powerOf(hass, config.power),
    limit: powerOf(hass, config.limit),
    restore: powerOf(hass, config.restore_below),
    unit,
    limitUnit,
    restoreUnit: under ?? limitUnit,
    updated: updated.length ? Math.max(...updated) : null,
  };
};

// Every entity the options name.
export const entitiesOf = (config) =>
  [config.power, config.limit, config.restore_below, ...(Array.isArray(config.loads) ? config.loads : []).flatMap((x) => (x && typeof x === "object" ? Object.values(x) : []))].map(entityOf).filter(Boolean);
