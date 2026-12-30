// ---------------------------------------------------------------------------
// The timeline: what each load went through over the last hours, and the estimate of what comes
// ---------------------------------------------------------------------------
import { journalOf, signalsOf } from "./house-rules.js";
import { entityOf, NO_VALUE } from "./references.js";
import { historyOf } from "./store.js";
import { stateOf } from "./written-loads.js";

export const HOURS = 3;
// The present stands at three quarters of the window.
const PAST = 0.75;

export const windowOf = (now, hours) => {
  const length = (hours > 0 ? Math.min(24, hours) : HOURS) * 3600000;
  return { from: now - length * PAST, now, to: now + length * (1 - PAST) };
};

// From the recorded states: { s, a, lu } rows, `lu` in seconds. Nothing recorded, nothing known.
const recordedOf = (load, from, now) => {
  const id = entityOf(load.ref);
  const attribute = id && load.ref !== id ? load.ref.slice(id.length + 1) : null;
  const rows = id ? historyOf(id, !!attribute) || [] : [];
  const out = [];
  let at = from;
  let state = "unknown";
  for (const r of rows) {
    // `lc` is when the state itself changed: an attribute changed at `lu`.
    const ts = Math.max(from, (attribute ? r.lu : (r.lc ?? r.lu)) * 1000);
    if (ts > now) break;
    if (ts > at) out.push({ from: at, to: ts, state });
    at = ts;
    const value = attribute ? (r.s === "unavailable" ? null : r.a?.[attribute]) : r.s;
    state = stateOf(value === undefined || value === null || NO_VALUE.includes(String(value).toLowerCase()) ? null : value, load.states);
  }
  if (now > at) out.push({ from: at, to: now, state });
  return out;
};

// Neighbours of the same state joined.
const joined = (list) => {
  const out = [];
  for (const s of list) {
    if (out.at(-1)?.state === s.state) out.at(-1).to = s.to;
    else out.push({ ...s });
  }
  return out;
};

export const segmentsOf = (plan, load, { from, now, to }, midnight) => {
  const past = joined(plan.dimming ? signalsOf(plan.rule, load, from, now) : plan.rule ? journalOf(plan.rule, load, from, now, midnight) : recordedOf(load, from, now));
  // The recorded history may lag behind the state shown now.
  const last = past.at(-1);
  if (!plan.rule && last && last.state !== load.state) {
    const since = Math.min(now, Math.max(last.from, load.changed ?? now));
    if (since < now) {
      if (since > last.from) last.to = since;
      else past.pop();
      past.push({ from: since, to: now, state: load.state });
    }
  }
  const end = load.resumeAt ?? (load.delay ? now + load.delay : null);
  if (end !== null) past.push({ from: now, to: Math.min(to, end), state: load.state, estimate: true });
  return past;
};
