import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { LIMITS, WRITTEN } from "../scripts/screenshots/list.mjs";
import { mockHass, NOW } from "../scripts/screenshots/mock.mjs";
import { load } from "./load.mjs";
import { source } from "./source.mjs";

const mc = load(["readRef", "powerOf", "delayOf", "timeOf", "timeAt", "kindOf", "KINDS", "ROOMS", "stateOf", "ruleOf", "findRule", "devicePower", "writtenOf", "segmentsOf", "windowOf", "midnightOf", "ensureHistory", "store", "sceneSvg", "STRINGS", "LoadSheddingCard", "LoadSheddingMiniCard", "LoadSheddingMiniCardEditor"]);
const plain = (x) => JSON.parse(JSON.stringify(x));
const RULE = "sensor.load_shedding_state";
const MIN = 60000;
const TZ = "Europe/Paris";
beforeEach(() => mc.store.data.clear());

const card = (Cls, config = {}, hass = mockHass()) => {
  const el = new Cls();
  el._now = () => NOW;
  el._config = { type: "custom:x", ...config };
  el._hass = hass;
  el._update = () => {};
  return el;
};
const render = (el) => {
  el._collect();
  return el._render();
};
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const click = (el, action, arg = "") => el._click({ composedPath: () => [{ dataset: { action, arg } }], detail: 1 });
const rule = (hass) => mc.ruleOf(hass, RULE, NOW);
const change = (hass, attributes, state) => {
  const st = hass.states[RULE];
  hass.states[RULE] = { ...st, state: state ?? st.state, attributes: { ...st.attributes, ...attributes } };
  return hass;
};

test("the card only reads: it calls no action of Home Assistant", () => {
  assert.doesNotMatch(source, /callService|call_service|execute_script|callApi/);
});

test("a value that is missing, unavailable or unknown is null, never zero", () => {
  const hass = { states: { "sensor.zero": { state: "0", attributes: { why: "" } }, "sensor.gone": { state: "unavailable", attributes: { why: "x" } }, "sensor.what": { state: "unknown", attributes: {} } } };
  assert.equal(mc.powerOf(hass, "sensor.zero"), 0);
  for (const ref of ["sensor.gone", "sensor.what", "sensor.missing", "sensor.zero.why", "sensor.gone.why", undefined, null]) assert.equal(mc.powerOf(hass, ref), null, String(ref));
  assert.equal(mc.powerOf(hass, 0), 0);
  assert.equal(mc.readRef(hass, "Under 7.5 kVA for 5 min").value, "Under 7.5 kVA for 5 min");
});

test("a power in kW and a limit in kVA keep their units, and give no margin (#6)", () => {
  const of = (power, limit, restore) => {
    const st = ([state, unit]) => ({ state: String(state), attributes: unit ? { unit_of_measurement: unit } : {} });
    const hass = { ...mockHass(), states: { "sensor.p": st(power), "sensor.l": st(limit), "sensor.l2": st(["normal"]), ...(restore ? { "sensor.r": st(restore) } : {}) } };
    const config = { power: "sensor.p", limit: "sensor.l", loads: [{ name: "Wallbox", state: "sensor.l2" }], ...(restore ? { restore_below: "sensor.r" } : {}) };
    const el = card(mc.LoadSheddingCard, config, hass);
    return { html: render(el), el };
  };
  for (const [power, limit, stats] of [
    [[3, "kW"], [12, "kVA"], "3 kW / 12 kVA"],
    [[3000, "VA"], [12000, "W"], "3 kVA / 12 kW"],
  ]) {
    const { html, el } = of(power, limit);
    assert.equal(el._statsText(), stats);
    assert.equal(el._share(), null);
    assert.match(text(html), /Margin unknown/);
    assert.doesNotMatch(html, /of margin|class="gauge"/);
  }
  // The same quantity, or a limit without a unit: the margin is known.
  for (const [power, limit, stats, margin] of [
    [[3, "kVA"], [12, "kVA"], "3 / 12 kVA", /9 kVA of margin/],
    [[3, "kW"], [12000, "W"], "3 / 12 kW", /9 kW of margin/],
    [[3, "kVA"], [12000], "3 / 12 kVA", /9 kVA of margin/],
    [[3000], [12, "kVA"], "3 / 12 kVA", /9 kVA of margin/],
  ]) {
    const { html, el } = of(power, limit);
    assert.equal(el._statsText(), stats);
    assert.match(text(html), margin);
  }
  // A resume threshold in the other quantity keeps its unit, without a mark on the bar.
  const { html } = of([3, "kVA"], [12, "kVA"], [9, "kW"]);
  assert.match(text(html), /9 kVA of margin resumes under 9 kW/);
  assert.doesNotMatch(html, /<i style="left:75/);
  assert.match(of([3, "kVA"], [12, "kVA"], [9, "kVA"]).html, /<i style="left:75/);
});

test("powers in W, times and delays", () => {
  const hass = mockHass();
  assert.equal(mc.powerOf(hass, "sensor.house_power"), 7800);
  assert.equal(mc.timeOf(NOW / 1000), NOW);
  assert.equal(mc.timeOf("2026-01-20T18:12:00Z"), NOW);
  assert.equal(mc.timeOf("soon"), null);
  assert.equal(mc.delayOf(hass, "sensor.boiler_delay", NOW), 3 * MIN);
  assert.equal(mc.delayOf(hass, "sensor.wallbox_resume", NOW), 13 * MIN);
  assert.equal(mc.delayOf(hass, 0, NOW), null);
  hass.states["sensor.s"] = { state: "90", attributes: { unit_of_measurement: "s" } };
  assert.equal(mc.delayOf(hass, "sensor.s", NOW), 90000);
});

test("a limit in amperes stays in amperes; a current is never read as a power", () => {
  const hass = mockHass();
  const set = (id, state, unit) => {
    hass.states[id] = { state, attributes: unit ? { unit_of_measurement: unit } : {} };
  };
  const cap = (ref) => text(render(card(mc.LoadSheddingCard, { loads: [{ name: "EV", state: "sensor.heat_pump_status", cap: ref }] }, hass))).match(/capped at (.*?) Limited/)?.[1];
  set("sensor.cap", "6", "A");
  assert.equal(cap("sensor.cap"), "6 A");
  set("sensor.cap", "0", "A");
  assert.equal(cap("sensor.cap"), "0 A");
  set("sensor.cap", "50", "%");
  assert.equal(cap("sensor.cap"), "50 %");
  set("sensor.cap", "1.4", "kW");
  assert.equal(cap("sensor.cap"), "1.4 kW");
  set("sensor.cap", "unavailable", "A");
  assert.equal(cap("sensor.cap"), undefined);
  assert.equal(cap("6 A"), "6 A");
  assert.equal(cap(1400), "1.4 kW");
  const units = [["6", "A", null], ["230", "V", null], ["5", "kWh", null], ["7.8", "kVA", 7800], ["2", "MW", 2e6], ["500", "mW", 0.5], ["900", undefined, 900]];
  for (const [state, unit, power] of units) {
    set("sensor.p", state, unit);
    assert.equal(mc.powerOf(hass, "sensor.p"), power, `${state} ${unit}`);
  }
});

test("states: the usual words, those of `states`, and nothing guessed", () => {
  assert.equal(mc.stateOf("Suspended"), "shed");
  assert.equal(mc.stateOf("limited"), "limited");
  assert.equal(mc.stateOf("on"), "unknown");
  assert.equal(mc.stateOf(null, { normal: "off" }), "unknown");
  assert.equal(mc.stateOf("on", { shed: true, normal: false }), "shed");
  assert.equal(mc.stateOf("2", { limited: [1, 2], shed: 3 }), "limited");
});

test("a House Rules rule: the last load cut waits once the power is under the resume limit", () => {
  const p = rule(mockHass());
  assert.deepEqual(plain(p.loads.map((l) => [l.name, l.priority, l.state, l.power])), [["EV charger", 1, "shed", 0], ["Water heater", 2, "waiting", 0], ["Heat pump", 3, "normal", 1400], ["Tumble dryer", 4, "normal", 2100]]);
  assert.deepEqual(plain(p.loads[0].reason), { over: 9000, measured: 9400 });
  assert.equal(p.loads[0].since, NOW - 25 * MIN);
  assert.equal(p.unit, "VA");
  assert.deepEqual(plain(rule(change(mockHass(), { power: 8200 })).loads.map((l) => l.state)), ["shed", "shed", "normal", "normal"]);
  // No power: the condition cannot be said met.
  assert.equal(rule(change(mockHass(), { power: null })).loads[1].state, "shed");
});

test("a House Rules rule: the reason is only the one it gives", () => {
  assert.equal(rule(change(mockHass(), { today: { events: [] } })).loads[0].reason, null);
  const under = [{ ts: NOW / 1000 - 60, action: "shed", entity_id: "switch.ev_charger", house: 4000 }];
  assert.equal(rule(change(mockHass(), { today: { events: under } })).loads[0].reason, null);
  assert.match(text(render(card(mc.LoadSheddingCard, {}, change(mockHass(), { today: { events: [] } })))), /Reason Not provided Resume Under 7\.5 kVA/);
  const forced = rule(mockHass({ state: "forced" }));
  assert.ok(forced.loads.every((l) => l.state === "shed" && l.reason.key === "r_period" && l.resume.key === "end_period"));
});

test("a House Rules rule: overrides, a load that is unavailable, a rule that is", () => {
  const until = new Date(NOW + 30 * MIN).toISOString();
  const p = rule(change(mockHass(), { kept: ["climate.heat_pump"], dry_run: true, snoozed_until: until }, "snoozed"));
  assert.deepEqual(plain(p.overrides.map((o) => o.key)), ["o_dry", "o_paused", "o_kept"]);
  const hass = mockHass();
  hass.states["switch.tumble_dryer"].state = "unavailable";
  assert.equal(rule(hass).loads[3].state, "unknown");
  const el = card(mc.LoadSheddingCard);
  render(el);
  // Its attributes are gone: the rule found before is kept, with its loads for a moment, then nothing is said of them.
  el._hass = mockHass({ state: "unavailable" });
  assert.match(text(render(el)), /EV charger/);
  el._holdTimer = "over";
  assert.match(text(render(el)), /Unknown.*No data from the coordinator/);
});

test("the rule is found by itself, one that watches a limit first; none, and the card says how to set it up", () => {
  const hass = mockHass();
  hass.states["sensor.a_state"] = { state: "idle", attributes: { rule_type: "load_shedding", loads: ["switch.x"], max_power: null } };
  assert.equal(mc.findRule(hass, {}), RULE);
  assert.equal(mc.findRule(hass, { entity: "sensor.a_state" }), "sensor.a_state");
  assert.match(text(render(card(mc.LoadSheddingCard, {}, { ...hass, states: {} }))), /No load shedding found/);
});

test("another sensor picked in place of the rule is said, not shown as unknown", () => {
  assert.match(text(render(card(mc.LoadSheddingCard, { entity: "sensor.house_power" }))), /sensor\.house_power is not the state sensor of a load shedding rule/);
  for (const [entity, hass] of [[RULE, mockHass({ state: "unavailable" })], ["sensor.not_there_yet", mockHass()]]) assert.match(text(render(card(mc.LoadSheddingCard, { entity }, hass))), /No data from the coordinator/);
});

test("loads written in the options: what is given is shown, what is not is said", () => {
  const out = text(render(card(mc.LoadSheddingCard, WRITTEN)));
  assert.match(out, /1\.2 kVA of margin resumes under 7\.5 kVA/);
  assert.match(out, /1 EV charger 0 W · shed since 18:47 Shed Reason Subscribed power exceeded Resume Under 7\.5 kVA for 5 min Estimate around 19:25, not guaranteed/);
  assert.match(out, /2 Water heater 0 W Waiting to resume Reason Subscribed power exceeded Resume Minimum time off Delay 3 min/);
  assert.match(out, /3 Heat pump 1\.2 kW · capped at 1\.5 kW Limited Reason Not provided/);
  assert.match(out, /4 Tumble dryer 2\.1 kW Normal/);
  assert.match(out, /\? Pool pump No data from the coordinator Unknown/);
  assert.match(out, /Manual overrides Tumble dryer · Manual override · until 21:00/);
});

test("a power that is not known is not a zero; an estimate already past is left out", () => {
  const hass = mockHass();
  hass.states["sensor.wallbox_power"].state = "unknown";
  hass.states["sensor.wallbox_resume"].state = new Date(NOW - MIN).toISOString();
  hass.states["sensor.house_power"].state = "unavailable";
  const out = text(render(card(mc.LoadSheddingCard, WRITTEN, hass)));
  assert.match(out, /EV charger Power unknown · shed since/);
  assert.doesNotMatch(out, /not guaranteed/);
  assert.match(out, /Margin unknown/);
});

test("priorities: the order of the list, else the entity's; an unknown one comes last", () => {
  const hass = mockHass();
  hass.states["sensor.p"] = { state: "1", attributes: {} };
  const loads = [{ name: "A", state: "sensor.x", priority: "sensor.none" }, { name: "B", state: "sensor.x" }, { name: "C", state: "sensor.x", priority: "sensor.p" }];
  assert.deepEqual(plain(mc.writtenOf(hass, { loads }, NOW).loads.map((l) => [l.name, l.priority])), [["C", 1], ["B", 2], ["A", null]]);
});

test("the pill says what matters most; normal only when every load is known", () => {
  const pill = (config, hass) => render(card(mc.LoadSheddingCard, config, hass)).match(/class="bst s-(\w+)"[^>]*title="([^"]*)"/).slice(1);
  assert.deepEqual(plain(pill({}, mockHass())), ["shed", "Shed: 1"]);
  assert.deepEqual(plain(pill({}, mockHass({ state: "forced" }))), ["shed", "Shed: 4"]);
  assert.deepEqual(plain(pill({}, mockHass({ state: "normal" }))), ["normal", "Normal"]);
  const hass = mockHass({ state: "normal" });
  hass.states["switch.tumble_dryer"].state = "unavailable";
  assert.deepEqual(plain(pill({}, hass)), ["unknown", "Unknown: 1"]);
  assert.deepEqual(plain(pill({ entity: RULE }, mockHass({ state: "unavailable" }))), ["unknown", "Unknown"]);
});

const spans = (list) => plain(list.map((s) => [Math.round((s.from - NOW) / MIN), Math.round((s.to - NOW) / MIN), s.state, ...(s.estimate ? ["estimate"] : [])]));
const timeline = (plan, i) => spans(mc.segmentsOf(plan, plan.loads[i], mc.windowOf(NOW, 3), mc.midnightOf(NOW, TZ)));

test("the timeline of a House Rules rule, from its journal of the day", () => {
  const p = rule(mockHass());
  assert.deepEqual(timeline(p, 0), [[-135, -110, "normal"], [-110, -80, "shed"], [-80, -25, "normal"], [-25, 0, "shed"]]);
  assert.deepEqual(timeline(p, 2), [[-135, 0, "normal"]]);
  // Cut without a line in the journal: nothing is known before the time the rule says.
  const night = rule(change(mockHass(), { today: { events: [] } }));
  assert.deepEqual(spans(mc.segmentsOf(night, night.loads[0], mc.windowOf(NOW, 3), NOW - 60 * MIN)), [[-135, -25, "unknown"], [-25, 0, "shed"]]);
  // Cut before midnight: off since the day began.
  const before = rule(change(mockHass(), { today: { events: [] }, shed_info: { "switch.ev_charger": { at: (NOW - 200 * MIN) / 1000 } } }));
  assert.deepEqual(spans(mc.segmentsOf(before, before.loads[0], mc.windowOf(NOW, 3), NOW - 60 * MIN)), [[-135, -60, "unknown"], [-60, 0, "shed"]]);
});

test("the timeline of the loads of the options, from the history, and the estimate after now", async () => {
  const hass = mockHass();
  const plan = mc.writtenOf(hass, WRITTEN, NOW);
  // No history yet: only what the present says.
  assert.deepEqual(timeline(plan, 3), [[-135, -115, "unknown"], [-115, 0, "normal"]]);
  await mc.ensureHistory(hass, ["sensor.wallbox_status", "sensor.boiler_status", "sensor.dryer_status", "sensor.pool_status"], NOW - 135 * MIN, NOW, false);
  assert.deepEqual(timeline(plan, 0), [[-135, -25, "normal"], [-25, 0, "shed"], [0, 13, "shed", "estimate"]]);
  assert.deepEqual(timeline(plan, 1), [[-135, -23, "normal"], [-23, -3, "shed"], [-3, 0, "waiting"], [0, 3, "waiting", "estimate"]]);
  assert.deepEqual(timeline(plan, 3), [[-135, -115, "unknown"], [-115, 0, "normal"]]);
  assert.deepEqual(timeline(plan, 4), [[-135, 0, "unknown"]]);
});

test("the history is asked once the timeline is open, once for several cards; no recorder is no error", async () => {
  const hass = mockHass();
  let asked = 0;
  const { callWS } = hass;
  hass.callWS = (m) => {
    asked++;
    return callWS(m);
  };
  const el = card(mc.LoadSheddingCard, WRITTEN, hass);
  render(el);
  el._loadData();
  assert.equal(asked, 0);
  click(el, "fold");
  el._loadData();
  el._loadData();
  assert.equal(asked, 1);
  assert.match(text(render(el)), /Decision timeline.*16:57.*19:12.*19:57.*1\. EV charger/);
  mc.store.data.clear();
  hass.callWS = () => Promise.reject(new Error("unknown_command"));
  await mc.ensureHistory(hass, ["sensor.wallbox_status"], NOW - MIN, NOW, false);
  assert.match(text(render(el)), /Decision timeline/);
});

test("an attribute's history follows its own changes, not those of the state", () => {
  const at = (min) => (NOW - min * MIN) / 1000;
  const hass = mockHass();
  hass.states["sensor.a"] = { state: "on", attributes: { mode: "shed" }, last_changed: new Date(NOW - 100 * MIN).toISOString() };
  mc.store.data.set("sensor.a|true", { rows: [{ s: "on", a: { mode: "normal" }, lu: at(100) }, { s: "on", a: { mode: "shed" }, lu: at(40), lc: at(100) }] });
  const plan = mc.writtenOf(hass, { loads: [{ state: "sensor.a.mode" }] }, NOW);
  assert.deepEqual(timeline(plan, 0), [[-135, -100, "unknown"], [-100, -40, "normal"], [-40, 0, "shed"]]);
});

test("a House Rules rule that does not act has no load about to resume", () => {
  const p = (attributes, state) => rule(change(mockHass(), attributes, state));
  for (const [a, s] of [[{}, "snoozed"], [{}, "backoff"], [{ blocked_by: "master" }], [{ blocked_by: "conditions" }]]) assert.deepEqual(plain(p(a, s).loads.slice(0, 2).map((l) => l.state)), ["shed", "shed"]);
  assert.deepEqual(plain(p({ backoff_until: NOW / 1000 + 600 }, "backoff").overrides), [{ key: "o_paused", until: NOW + 10 * MIN }]);
  assert.equal(p({ blocked_by: "master" }).overrides[0].key, "o_paused");
  assert.equal(p({ blocked_by: "conditions" }).overrides.length, 0);
});

test("the rule found stays while it is unavailable, even when there is another", () => {
  const hass = mockHass();
  hass.states["sensor.other_state"] = { state: "armed", attributes: { rule_type: "load_shedding", loads: ["switch.x"], max_power: 3000 } };
  const el = card(mc.LoadSheddingCard, {}, hass);
  render(el);
  hass.states[RULE] = { state: "unavailable", attributes: {} };
  render(el);
  assert.equal(el._rule, RULE);
  el._holdTimer = "over";
  assert.match(text(render(el)), /No data from the coordinator/);
  delete hass.states[RULE];
  render(el);
  assert.equal(el._rule, "sensor.other_state");
});

test("the registry is read once, not on each update of the states", () => {
  const hass = mockHass();
  let reads = 0;
  hass.entities = new Proxy(hass.entities, { ownKeys: (o) => (reads++, Reflect.ownKeys(o)) });
  for (let i = 0; i < 5; i++) assert.equal(mc.devicePower({ ...hass }, "switch.ev_charger"), "sensor.ev_charger_power");
  assert.equal(reads, 1);
});

test("an input_datetime is read in the time zone of Home Assistant, a time alone as the next one", () => {
  const hass = mockHass();
  assert.equal(mc.timeAt(hass, "input_datetime.dryer_override_until", NOW), NOW + 108 * MIN);
  const time = (h) => {
    hass.states["input_datetime.t"] = { state: `${h}:00:00`, attributes: { has_date: false, has_time: true, timestamp: h * 3600 } };
    return mc.timeAt(hass, "input_datetime.t", NOW);
  };
  assert.equal(time(21), NOW + 108 * MIN);
  assert.equal(time(18), NOW + (24 * 60 - 72) * MIN);
});

test("noise around zero is zero", () => {
  assert.equal(card(mc.LoadSheddingCard)._power(-0.3), "0 W");
});

test("a click on a load opens what the card reads, not its switch", () => {
  const el = card(mc.LoadSheddingCard);
  assert.doesNotMatch(render(el), /data-arg="(switch|climate)\./);
  // A load whose state is its own switch opens nothing.
  const own = render(card(mc.LoadSheddingCard, { loads: [{ state: "switch.ev_charger", states: { normal: "on", shed: "off" } }] }));
  assert.match(own, /<div class="tile s-shed"/);
  assert.doesNotMatch(own, /data-action="info"/);
  click(el, "info", "sensor.ev_charger_power");
  assert.equal(el.events[0].type, "hass-more-info");
  assert.equal(el.events[0].detail.entityId, "sensor.ev_charger_power");
});

test("the mini card: the header alone, unfolded by its button, folded back when it leaves", () => {
  const el = card(mc.LoadSheddingMiniCard);
  assert.doesNotMatch(render(el), /class="content"/);
  click(el, "zoom");
  assert.match(render(el), /class="content"/);
  el.disconnectedCallback();
  assert.doesNotMatch(render(el), /class="content"/);
  assert.doesNotMatch(render(card(mc.LoadSheddingMiniCard, { zoom: false })), /data-action="zoom"/);
});

test("the house shows the four loads that matter most, in the order they are shed", () => {
  const el = card(mc.LoadSheddingCard, WRITTEN);
  render(el);
  assert.deepEqual(plain(el._scene().loads.map((l) => [l.kind, l.state])), [["ev", "shed"], ["water_heater", "waiting"], ["heat_pump", "limited"], ["dryer", "normal"]]);
});

test("the scene: every appliance in every state, by day and by night, from no load to four", () => {
  for (const kind of mc.KINDS) {
    assert.ok(mc.ROOMS[kind], kind);
    const all = ["normal", "limited", "shed", "waiting", "unknown"].flatMap((state) => [false, true].map((night) => mc.sceneSvg({ loads: [{ kind, state }], share: 0.5, known: true }, night)));
    assert.equal(new Set(all).size, 10, kind);
    for (const s of all) assert.doesNotMatch(s, / id="|NaN|undefined|<text/);
  }
  for (let n = 0; n <= 4; n++) {
    const s = mc.sceneSvg({ loads: Array.from({ length: n }, () => ({ kind: "heat_pump", state: "shed" })), share: null, known: n > 0 }, false);
    assert.doesNotMatch(s, /NaN|undefined/);
    assert.equal((s.match(/class="flow"/g) || []).length, n ? 2 : 0);
    // The rooms stay inside the walls.
    const rooms = [...s.matchAll(/<svg x="([\d.]+)" y="38" width="([\d.]+)"/g)];
    assert.ok(rooms.length >= Math.max(n, 2), `${n}: ${rooms.length} rooms`);
    for (const [, x, w] of rooms) assert.ok(Number(x) >= 190 && Number(x) + Number(w) <= 402.5, `${n}: ${x} ${w}`);
  }
});

test("the picture of a load, from its name in several languages or its entity", () => {
  const kinds = { Climatisation: "air_conditioner", Klimaanlage: "air_conditioner", "Air conditioning": "air_conditioner", "Home battery": "battery", Stromspeicher: "battery", Batterie: "battery", "Borne de recharge": "ev", Wallbox: "ev", "Chauffe-eau": "water_heater", Warmwasser: "water_heater", "Pompe à chaleur": "heat_pump", "Sèche-linge": "dryer", "Lave-vaisselle": "dishwasher", "Lave-linge": "washer", Four: "oven", "Pompe de piscine": "pool", Radiateur: "radiator", Whatever: "plug", "Card reader": "plug" };
  for (const [name, kind] of Object.entries(kinds)) assert.equal(mc.kindOf(undefined, name, "switch.x"), kind, name);
  assert.equal(mc.kindOf(undefined, "Office", "climate.office"), "heat_pump");
  assert.equal(mc.kindOf("oven", "Office", "climate.office"), "oven");
});

test("names and reasons are escaped", () => {
  const hass = mockHass();
  hass.states["sensor.heat_pump_status"].attributes.friendly_name = '<img src=x onerror="1">';
  hass.states["sensor.wallbox_status"].attributes.reason = "<script>";
  const el = card(mc.LoadSheddingCard, { ...WRITTEN, title: "<b>x" }, hass);
  el._open = true;
  assert.doesNotMatch(render(el), /<img|<script>|<b>x/);
});

test("no filled button", () => {
  for (const [, body] of source.matchAll(/\.foldhd \{([^}]*)\}/g)) assert.doesNotMatch(body, /background/);
  assert.match(source, /button\.tile:hover \{ background: color-mix\(in srgb, var\(--c\) 8%/);
});

test("every language has every text, with the same placeholders", () => {
  const en = mc.STRINGS.en;
  const vars = (s) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();
  assert.equal(Object.keys(mc.STRINGS).length, 22);
  for (const [l, table] of Object.entries(mc.STRINGS)) {
    assert.deepEqual(plain(Object.keys(table).sort()), plain(Object.keys(en).sort()), l);
    for (const [k, v] of Object.entries(table)) assert.equal(vars(v), vars(en[k]), `${l}.${k}`);
  }
});

test("the editor names every field; loads of the YAML take the place of the rule", () => {
  const fields = (config) => {
    const ed = new mc.LoadSheddingMiniCardEditor();
    ed.appendChild = () => {};
    ed._hass = mockHass();
    ed._config = { type: "custom:load-shedding-mini-card", ...config };
    ed._render();
    const list = ed._form.schema.flatMap((x) => x.schema ?? [x]);
    for (const s of list) assert.notEqual(ed._form.computeLabel(s), s.name);
    if (config.offered) assert.deepEqual(plain(list.find((s) => s.name === "entity").selector.entity.include_entities), config.offered);
    return list.map((s) => s.name);
  };
  // Only the rules are offered, and the one set already.
  fields({ offered: [RULE] });
  fields({ entity: "sensor.gone", offered: ["sensor.gone", RULE] });
  assert.ok(fields({}).includes("zoom"));
  assert.ok(fields({}).includes("entity"));
  assert.ok(!fields(WRITTEN).includes("entity"));
});

test("one load away is held on its own: the others follow their entities", () => {
  const hass = mockHass();
  const el = card(mc.LoadSheddingCard, WRITTEN, hass);
  render(el);
  hass.states["sensor.wallbox_status"] = { ...hass.states["sensor.wallbox_status"], state: "unavailable" };
  hass.states["sensor.dryer_status"] = { ...hass.states["sensor.dryer_status"], state: "limited" };
  render(el);
  const states = () => plain(el._plan.loads.map((l) => l.state));
  assert.deepEqual(states(), ["shed", "waiting", "limited", "limited", "unknown"]);
  el._holdTimer = "over";
  render(el);
  assert.deepEqual(states(), ["unknown", "waiting", "limited", "limited", "unknown"]);
  // Still away, it no longer keeps another one from being held.
  hass.states["sensor.boiler_status"] = { ...hass.states["sensor.boiler_status"], state: "unavailable" };
  render(el);
  render(el);
  assert.deepEqual(states(), ["unknown", "waiting", "limited", "limited", "unknown"]);
});

test("a state that is unknown to the card, its entity there, is not held", () => {
  const hass = mockHass();
  const el = card(mc.LoadSheddingCard, WRITTEN, hass);
  render(el);
  hass.states["sensor.wallbox_status"] = { ...hass.states["sensor.wallbox_status"], state: "something else" };
  render(el);
  assert.equal(el._plan.loads[0].state, "unknown");
});

test("a load with its own limit: within, above, not in effect", () => {
  const el = card(mc.LoadSheddingCard, LIMITS);
  const html = text(render(el));
  assert.match(html, /2 of 3 within the limit/);
  assert.match(html, /Heat pump 3\.6 kW · since 18:38/);
  assert.match(html, /Above the limit 5\.2 kW \/ 4\.2 kW/);
  assert.match(html, /Not in effect 900 W \/ 4\.2 kW/);
  assert.doesNotMatch(html, /First shed at the top/);
  const grid = text(render(card(mc.LoadSheddingCard, { ...LIMITS, layout: "grid" })));
  assert.match(grid, /Heat pump Limited Within the limit 3\.6 kW \/ 4\.8 kW since 18:38/);
  assert.doesNotMatch(grid, /Reason/);
});

test("a limit is only compared with a power of its own unit", () => {
  const hass = mockHass();
  const loads = (limit, extra = {}) => ({ ...LIMITS, loads: [{ ...LIMITS.loads[0], limit, ...extra }] });
  hass.states["sensor.kva"] = { state: "4.2", attributes: { unit_of_measurement: "kVA" } };
  hass.states["sensor.kw"] = { state: "4.2", attributes: { unit_of_measurement: "kW" } };
  hass.states["sensor.amps"] = { state: "16", attributes: { unit_of_measurement: "A" } };
  const bar = (config) => /class="own/.test(render(card(mc.LoadSheddingCard, config, hass)));
  assert.equal(bar(loads("sensor.kw")), true);
  assert.equal(bar(loads("sensor.kva")), false);
  assert.equal(bar(loads("sensor.amps")), false);
  // A power that is lost leaves an empty bar.
  assert.doesNotMatch(render(card(mc.LoadSheddingCard, loads(4200, { power: "sensor.gone" }), hass)), /<b style="width/);
  assert.match(text(render(card(mc.LoadSheddingCard, loads(4200, { power: "sensor.gone" }), hass))), /Power unknown/);
});

const DIMMING = "sensor.grid_dimming_state";
const dimming = (state = "active", more = {}) => {
  const hass = mockHass();
  delete hass.states[RULE];
  hass.states[DIMMING] = {
    state,
    attributes: {
      rule_type: "grid_dimming", signals_from: (NOW - 24 * 60 * MIN) / 1000,
      groups: [
        { name: "Heat pump", command: "switch.heat_pump_dimming", signal: true, since: (NOW - 34 * MIN) / 1000, power: 3600, limit: 4800, power_entity: "sensor.grid_power_heat_pump", ends: (NOW + 86 * MIN) / 1000 },
        { name: "Wallbox", signal: false, power: 0, limit: 4200 },
        { name: "Battery", signal: null, power: null, limit: 4200 },
      ],
      signals: [{ name: "Heat pump", start: (NOW - 34 * MIN) / 1000, end: null }, { name: "Heat pump", start: (NOW - 100 * MIN) / 1000, end: (NOW - 80 * MIN) / 1000 }],
      ...more,
    },
  };
  return hass;
};

test("a House Rules rule that dims on the signal of the grid operator", () => {
  const hass = dimming();
  const el = card(mc.LoadSheddingCard, {}, hass);
  const html = text(render(el));
  assert.match(html, /Grid dimming/);
  assert.match(html, /Heat pump 3\.6 kW · since 18:38 Limited Within the limit 3\.6 kW \/ 4\.8 kW Delay 1 hr 26 min/);
  assert.deepEqual(plain(el._plan.loads.map((l) => [l.kind, l.state])), [["heat_pump", "limited"], ["ev", "normal"], ["battery", "unknown"]]);
  const w = mc.windowOf(NOW, 3);
  const mins = (id) => plain(mc.segmentsOf(el._plan, el._plan.loads[id], w, 0)).filter((s) => !s.estimate).map((s) => [s.state, Math.round((s.to - s.from) / MIN)]);
  assert.deepEqual(mins(0), [["normal", 35], ["limited", 20], ["normal", 46], ["limited", 34]]);
  assert.deepEqual(mins(1), [["normal", 135]]);
  assert.match(text(render(card(mc.LoadSheddingCard, {}, dimming("snoozed", { snoozed_until: new Date(NOW + 30 * MIN).toISOString() })))), /Rule paused/);
});

test("a load shedding rule comes before one that dims", () => {
  const hass = dimming();
  hass.states[RULE] = mockHass().states[RULE];
  assert.equal(mc.findRule(hass, {}), RULE);
  assert.equal(mc.findRule(hass, { entity: DIMMING }), DIMMING);
});

test("grid dimming: the tiles keep their lines when a signal ends or a power is lost", () => {
  const lines = (change) => {
    const hass = dimming();
    const group = hass.states[DIMMING].attributes.groups[0];
    Object.assign(group, { ends: null }, change);
    return render(card(mc.LoadSheddingCard, { show_timeline: false }, hass));
  };
  const count = (html) => ["class=\"facts\"", "class=\"gauge\"", "class=\"now\""].map((x) => html.split(x).length);
  const on = count(lines({}));
  assert.deepEqual(count(lines({ signal: false, since: null })), on);
  const lost = lines({ power: null });
  assert.deepEqual(count(lost), on);
  assert.match(text(lost), /Power unknown — \/ 4\.8 kW/);
});

test("grid dimming: a group given back before the end of the signal is no longer limited", () => {
  const hass = dimming();
  Object.assign(hass.states[DIMMING].attributes.groups[0], { state: "released", power: 11000 });
  const el = card(mc.LoadSheddingCard, {}, hass);
  const html = text(render(el));
  assert.equal(el._plan.loads[0].state, "normal");
  assert.match(html, /Heat pump 11 kW Normal Not in effect 11 kW \/ 4\.8 kW/);
  assert.doesNotMatch(html, /Above the limit/);
});

test("power_max_age: a power received too long ago gives no margin, and stays as the last reading (#19)", () => {
  const iso = (min) => new Date(NOW - min * MIN).toISOString();
  const of = (config, { min = 38, reported, seen } = {}) => {
    const hass = mockHass({ state: "normal" });
    hass.states["sensor.meter"] = { entity_id: "sensor.meter", state: "4", attributes: { unit_of_measurement: "kVA", seen }, last_updated: iso(min), ...(reported === undefined ? {} : { last_reported: iso(reported) }) };
    const el = card(mc.LoadSheddingCard, { power: "sensor.meter", limit: 9000, restore_below: 7500, loads: [{ name: "Wallbox", state: "normal" }], ...config }, hass);
    return { out: text(render(el)), html: render(el), el };
  };
  const old = of({ power_max_age: 900 });
  assert.match(old.out, /Margin unknown resumes under 7\.5 k/);
  assert.match(old.out, /Last reading: 4 kVA at 18:34, 38 min ago/);
  assert.equal(old.el._statsText(), "— / 9 kVA");
  assert.equal(old.el._share(), null);
  assert.match(old.html, /class="gauge old"/);
  assert.match(old.out, /Normal/, "the state of the loads does not change");
  for (const [config, times] of [
    [{}, {}],
    [{ power_max_age: 0 }, {}],
    [{ power_max_age: "often" }, {}],
    [{ power_max_age: "01:00:00" }, {}],
    // The same value received again
    [{ power_max_age: 900 }, { reported: 2 }],
    [{ power_max_age: 900, power_updated: "sensor.meter.seen" }, { seen: iso(3) }],
    [{ power_max_age: 900, power_updated: "sensor.meter.seen" }, { seen: (NOW - 3 * MIN) / 1000 }],
  ])
    assert.match(of(config, times).out, /5 kVA of margin/, JSON.stringify([config, times]));
  // A time asked for and not known: no margin either
  for (const power_updated of ["sensor.meter.seen", "sensor.gone"]) assert.match(of({ power_max_age: 900, power_updated }, { min: 0 }).out, /Margin unknown.*Last reading: 4 kVA, at an unknown time/);
});

test("power_max_age with a rule: the meter tells the age, not the rule that changes with its loads (#19)", () => {
  const hass = mockHass({ state: "normal" });
  hass.states["sensor.meter"] = { entity_id: "sensor.meter", state: "5200", attributes: { unit_of_measurement: "VA" }, last_updated: new Date(NOW - 20 * MIN).toISOString() };
  const shown = (config) => text(render(card(mc.LoadSheddingCard, config, hass)));
  assert.match(shown({ power_max_age: 600 }), /of margin/);
  assert.match(shown({ power_max_age: 600, power_updated: "sensor.meter" }), /Margin unknown.*Last reading: 5\.2 kVA at 18:52, 20 min ago/);
  const el = card(mc.LoadSheddingCard, { power_updated: "sensor.meter" }, hass);
  assert.ok(el._signature().includes(hass.states["sensor.meter"]), "drawn again when the meter reports");
});
