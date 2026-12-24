// ---------------------------------------------------------------------------
// What the cards of a page share: the recent history of the states the timeline is drawn from
// ---------------------------------------------------------------------------

// Asked again after a minute, while a timeline is open.
export const HISTORY_TTL = 60000;

export const store = {
  cards: new Set(),
  rev: 0,
  // "entity|attributes" → { at, from, rows, pending }
  data: new Map(),
};

const keyFor = (id, attributes) => `${id}|${attributes}`;

// The states of each entity since `from`, in one request for those not known yet; `attributes`: with their attributes,
// for the states read from one.
export const ensureHistory = async (hass, ids, from, now, attributes) => {
  const missing = ids.filter((id) => {
    const d = store.data.get(keyFor(id, attributes));
    return !d || (!d.pending && (d.from > from || now - d.at >= HISTORY_TTL));
  });
  if (!missing.length) return;
  for (const id of missing) store.data.set(keyFor(id, attributes), { at: now, from, rows: store.data.get(keyFor(id, attributes))?.rows ?? null, pending: true });
  let answer = null;
  try {
    answer = await hass.callWS({
      type: "history/history_during_period",
      start_time: new Date(from).toISOString(),
      end_time: new Date(now).toISOString(),
      entity_ids: missing,
      include_start_time_state: true,
      significant_changes_only: false,
      minimal_response: !attributes,
      no_attributes: !attributes,
    });
  } catch (_e) {
    // No recorder: what is not known is drawn as such.
  }
  for (const id of missing) store.data.set(keyFor(id, attributes), { at: now, from, rows: answer?.[id] ?? store.data.get(keyFor(id, attributes))?.rows ?? null, pending: false });
  store.rev++;
  for (const card of store.cards) card._dataChanged();
};

export const historyOf = (id, attributes) => store.data.get(keyFor(id, attributes))?.rows ?? null;
