// ---------------------------------------------------------------------------
// What an option points at: an entity, an attribute of an entity, or a value written there
// ---------------------------------------------------------------------------
import { formatter, num } from "./helpers.js";

// "sensor.x", or "sensor.x.attribute" for one of its attributes.
const REFERENCE = /^([a-z_]+\.[a-z0-9_]+)(?:\.(\w+))?$/;
export const NO_VALUE = ["unavailable", "unknown", "none", ""];

export const entityOf = (ref) => (typeof ref === "string" ? (ref.match(REFERENCE)?.[1] ?? null) : null);

// The value of an option, null when there is none now: an entity that is missing, unavailable or unknown has no value,
// which is not a zero.
export const readRef = (hass, ref) => {
  if (ref === undefined || ref === null || ref === "") return { value: null, st: null };
  const match = typeof ref === "string" ? ref.match(REFERENCE) : null;
  if (!match) return { value: ref, st: null };
  const st = hass.states?.[match[1]] ?? null;
  if (!st || st.state === "unavailable") return { value: null, st };
  const value = match[2] ? st.attributes?.[match[2]] : st.state;
  return { value: value === undefined || value === null || NO_VALUE.includes(String(value).trim().toLowerCase()) ? null : value, st };
};

const unitOf = (st) => String(st?.attributes?.unit_of_measurement ?? "").trim();
const SCALES = { "": 1, k: 1000, K: 1000, M: 1e6, m: 0.001 };

// A power in W (or VA): a sensor in kW or kVA converted, a number without a unit taken as it is. A value in another unit
// (a current in A) is not a power.
export const powerOf = (hass, ref) => {
  const { value, st } = readRef(hass, ref);
  const n = num(value);
  if (n === null) return null;
  const unit = unitOf(st);
  if (!unit) return n;
  const scale = unit.match(/^([kKMm]?)(?:w|va)$/i)?.[1];
  return scale === undefined ? null : n * SCALES[scale];
};

// What a load is limited to: a power, or a value in the unit of its entity (6 A, 50 %), or a text (« 6 A »).
export const capOf = (hass, ref) => {
  const power = powerOf(hass, ref);
  if (power !== null) return { power };
  const { value, st } = readRef(hass, ref);
  if (value === null) return null;
  const n = num(value);
  return n === null ? { text: String(value) } : { value: n, unit: unitOf(st) };
};

// What a power is: active ("W") or apparent ("VA"), null for a value without a unit. One does not give the other.
export const powerUnit = (hass, ref) => {
  const unit = unitOf(hass.states?.[entityOf(ref)]);
  return /va$/i.test(unit) ? "VA" : /w$/i.test(unit) ? "W" : null;
};

// A time: a timestamp in seconds, or an ISO date.
export const timeOf = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const n = num(value);
  if (n !== null) return n > 1e11 ? n : n > 1e9 ? n * 1000 : null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
};

// The time an option gives. An input_datetime is written in the time zone of Home Assistant, which may not be the
// browser's: its timestamp is read instead; with a time alone, the next time it comes.
export const timeAt = (hass, ref, now) => {
  const { value, st } = readRef(hass, ref);
  const a = st?.attributes;
  if (value === null || entityOf(ref) !== ref || !ref.startsWith("input_datetime.") || !Number.isFinite(a?.timestamp)) return timeOf(value);
  if (a.has_date) return a.timestamp * 1000;
  const at = midnightOf(now, hass.locale?.time_zone === "local" ? undefined : hass.config?.time_zone) + a.timestamp * 1000;
  return at > now ? at : at + UNITS.d;
};

// The day's first instant in a time zone.
export const midnightOf = (now, timeZone) => {
  const p = {};
  const f = formatter(Intl.DateTimeFormat, "en-US", { hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23", timeZone });
  for (const { type, value } of f.formatToParts(new Date(now))) p[type] = Number(value);
  return Math.floor(now / 1000) * 1000 - (p.hour * 3600 + p.minute * 60 + p.second) * 1000;
};

// An age: a number of seconds, or "HH:MM:SS"; null when there is none (empty, zero, not an age).
export const ageOf = (value) => {
  const parts = String(value ?? "").trim().split(":").map(Number);
  const s = parts.reduce((sum, n) => sum * 60 + n, 0);
  return value !== "" && Number.isFinite(s) && s > 0 ? s * 1000 : null;
};

// When a reading was last received: the time an option gives, else the last report of its entity, the same value
// received again included. Null when it is not known.
export const readAt = (hass, ref, now) => {
  const { value, st } = readRef(hass, ref);
  if (value === null) return null;
  return timeAt(hass, ref, now) ?? (entityOf(ref) === ref ? timeOf(st?.last_reported ?? st?.last_updated) : null);
};

const UNITS = { s: 1000, min: 60000, h: 3600000, d: 86400000 };

// A delay in milliseconds: a number (minutes, or in the sensor's unit), or the time it ends at.
export const delayOf = (hass, ref, now) => {
  const { value, st } = readRef(hass, ref);
  const n = num(value);
  if (n !== null && n < 1e9) return n > 0 ? n * (UNITS[st?.attributes?.unit_of_measurement] ?? UNITS.min) : null;
  const at = timeAt(hass, ref, now);
  return at !== null && at > now ? at - now : null;
};

// What a load is, from its option, else from the words of its name and entity: the picture of its room.
export const KINDS = ["ev", "water_heater", "heat_pump", "air_conditioner", "battery", "radiator", "dryer", "washer", "dishwasher", "oven", "pool", "plug"];
const WORDS = [
  ["ev", /\bev\b|wallbox|charger|charging|borne|recharge|voiture|\bcar\b|\bauto\b|ladestation|laadpaal|elbil|зарядн/],
  ["water_heater", /water.?heater|chauffe.?eau|cumulus|ballon|boiler|warmwasser|termo|scaldabagno|бойлер|vattenvärm|varmtvand/],
  ["battery", /batter|\bakku|\baccu\b|stromspeicher|heimspeicher|batería|bateria|батаре|батери|акумул|аккумул|μπαταρ|akumul|akumulator/],
  ["pool", /pool|piscine|piscina|basen|bazén|zwembad|бассейн/],
  ["dryer", /dryer|s[eè]che.?linge|trockner|secadora|asciugatrice|droger|suszark|tørretumbler|torktumlare|сушил/],
  ["dishwasher", /dish.?washer|lave.?vaisselle|sp[uü]lmaschine|geschirr|lavavajillas|lavastoviglie|vaatwasser|zmywark|посудомо/],
  ["washer", /washing|washer|lave.?linge|waschmaschine|lavadora|lavatrice|wasmachine|pralk|стирал/],
  ["oven", /\boven\b|\bfour\b|hob|cook|plaque|backofen|\bherd\b|horno|forno|piekarnik|духов/],
  ["radiator", /radiator|radiateur|convect|heizk[oö]rper|radiador|kaloryfer|towel|радиатор/],
  ["air_conditioner", /air.?con|\bclim\b|climatis|klimaanlage|klimaanl[aæ]g|klimaanl[aä]gg|\bairco\b|aire.acond|ar.condic|condizionator|klimatyz|klimatiz|кондиц|κλιματισ|légkond|aer.condi/],
  ["heat_pump", /heat.?pump|pompe.?[aà].?chaleur|\bpac\b|w[aä]rmepumpe|climate|\bhvac\b|bomba.de.calor|pompa.di.calore|warmtepomp|värmepump/],
];
export const kindOf = (kind, name, entity) => {
  if (KINDS.includes(kind)) return kind;
  const text = `${name ?? ""} ${String(entity ?? "").replace(/[._]/g, " ")}`.toLowerCase();
  const word = WORDS.find(([, re]) => re.test(text))?.[0];
  if (word) return word;
  if (entity?.startsWith("water_heater.")) return "water_heater";
  return entity?.startsWith("climate.") ? "heat_pump" : "plug";
};
