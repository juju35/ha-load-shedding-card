// ---------------------------------------------------------------------------
// The full card
// ---------------------------------------------------------------------------
import { IllustratedCard } from "./base-card.js";
import { ICONS } from "./core.js";
import { esc, svgIcon } from "./helpers.js";
import { devicePower, findRule, ruleOf } from "./house-rules.js";
import { entityOf, midnightOf } from "./references.js";
import { ensureHistory, store } from "./store.js";
import { segmentsOf, windowOf } from "./timeline.js";
import { entitiesOf, overridesOf, STATES, writtenOf } from "./written-loads.js";

// The rooms of the header's house.
export const ROOMS_SHOWN = 4;
// How long what was known stays shown once its entities are gone, in ms.
const HOLD = 30000;
// Of the limit: the margin is said short under a fifth of it.
const SHORT = 0.2;

export class LoadSheddingCard extends IllustratedCard {
  static getConfigElement() {
    return document.createElement("load-shedding-card-editor");
  }

  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return this._isFolded() ? 2 : 4 + (this._plan?.loads.length ?? 3) * 2;
  }

  _written() {
    return (this._config.loads?.length ?? 0) > 0;
  }

  // What the render depends on: language, theme, the registry, the clock, the states of the entities read.
  _signature() {
    const h = this._hass;
    let ids = [];
    if (this._written()) ids = entitiesOf(this._config);
    else {
      const rule = findRule(h, this._config, this._rule) ?? this._rule;
      const loads = h.states?.[rule]?.attributes?.loads || [];
      ids = [rule, ...loads.flatMap((id) => [id, devicePower(h, id)])];
    }
    return [h.language, h.locale, h.themes?.darkMode, h.entities, store.rev, Math.floor(this._now() / 60000), ids.join(), ...ids.map((id) => h.states?.[id])];
  }

  _collect() {
    let plan = null;
    if (this._written()) plan = writtenOf(this._hass, this._config, this._now());
    else {
      this._rule = findRule(this._hass, this._config, this._rule) ?? this._rule ?? null;
      if (this._rule) plan = ruleOf(this._hass, this._rule, this._now());
    }
    this._plan = this._held(plan);
  }

  // The plan to show: while the coordinator reloads, or Home Assistant restarts, its entities are away for a few
  // seconds. What was known of them stays meanwhile, rather than a card that folds and comes back, moving the page.
  _held(plan) {
    const kept = this._known && this._holdTimer !== "over" ? this._merged(plan, this._known) : plan;
    if (kept === plan) {
      this._forget();
      this._known = plan?.known ? plan : null;
      return plan;
    }
    this._known = kept;
    this._holdTimer ??= setTimeout(() => {
      this._holdTimer = "over";
      this._dataChanged();
    }, HOLD);
    return kept;
  }

  // `plan` with what `known` says of the entities that are away; `plan` itself when none is.
  _merged(plan, known) {
    const away = (id) => !this._hass.states?.[id] || this._hass.states[id].state === "unavailable";
    if (!this._written()) return plan && !plan.known && away(plan.id) ? known : plan;
    const loads = plan.loads.map((l) => (l.state === "unknown" && away(entityOf(l.ref)) && known.loads.find((k) => k.id === l.id && k.state !== "unknown")) || l);
    const power = plan.power === null && known.power !== null && away(entityOf(this._config.power));
    if (!power && loads.every((l, i) => l === plan.loads[i])) return plan;
    return { ...plan, known: true, loads, overrides: overridesOf(loads), ...(power ? { power: known.power, unit: known.unit, limitUnit: known.limitUnit, restoreUnit: known.restoreUnit } : {}) };
  }

  _forget() {
    clearTimeout(this._holdTimer);
    this._holdTimer = null;
    this._known = null;
  }

  _window() {
    return windowOf(this._now(), Number(this._config.hours));
  }

  // The recorded states, once the timeline is open; a House Rules rule keeps its own journal.
  _loadData() {
    if (!this._open || !this._written()) return;
    const { from, now } = this._window();
    const refs = this._plan.loads.map((l) => l.ref).filter((ref) => entityOf(ref));
    for (const attributes of [false, true]) {
      const ids = [...new Set(refs.filter((ref) => (ref !== entityOf(ref)) === attributes).map(entityOf))];
      if (ids.length) ensureHistory(this._hass, ids, from, now, attributes);
    }
  }

  _emptyText() {
    if (!this._plan) return this._t("nothing");
    // The entity of the options, there but not a rule: another sensor was picked. One that is unavailable or not there
    // yet may be the right one.
    const st = this._hass.states?.[this._config.entity];
    const other = !this._written() && !this._plan.known && st && st.state !== "unavailable" && st.attributes?.rule_type !== "load_shedding";
    return other ? this._t("not_rule", { entity: this._config.entity }) : null;
  }

  _count(state) {
    return this._plan.loads.filter((l) => l.state === state).length;
  }

  // The state that matters most, the normal one only when no load is unknown.
  _level() {
    if (!this._plan.known) return "unknown";
    return ["shed", "waiting", "limited"].find((s) => this._count(s)) ?? (this._count("unknown") ? "unknown" : "normal");
  }

  _pillText() {
    const level = this._level();
    const n = this._count(level);
    return level === "normal" || !n ? this._t(`s_${level}`) : this._t("counted", { state: this._t(`s_${level}`), n: this._num(n) });
  }

  // A power in the unit of the house's: 640 W, 1.6 kW, 7.8 kVA.
  _power(v, unit = "W") {
    const kilo = Math.abs(v) >= 1000;
    // A meter's noise around zero is no « −0 W ».
    return `${this._num(kilo ? v / 1000 : Math.round(v) || 0, { maximumFractionDigits: kilo ? 1 : 0 })} ${kilo ? "k" : ""}${unit}`;
  }

  _statsText() {
    const { power, limit, unit, limitUnit = unit } = this._plan;
    if (power === null || power === undefined) return this._t("power_unknown");
    if (!(limit > 0)) return this._power(power, unit);
    if (limitUnit !== unit) return `${this._power(power, unit)} / ${this._power(limit, limitUnit)}`;
    const share = limit >= 1000 ? this._num(power / 1000, { maximumFractionDigits: 1 }) : this._num(power, { maximumFractionDigits: 0 });
    return `${share} / ${this._power(limit, unit)}`;
  }

  // A power in W says nothing of what is left of a limit in VA, nor the other way round.
  _share() {
    const { power, limit, unit, limitUnit = unit } = this._plan;
    return limit > 0 && power !== null && limitUnit === unit ? power / limit : null;
  }

  // The rooms show the loads that matter most, in the order they are shed.
  _scene() {
    const order = [...STATES, "unknown"];
    const loads = [...this._plan.loads].sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state)).slice(0, ROOMS_SHOWN);
    // The needle moves by hundredths, and is at the end only once the limit is reached: the picture is not drawn again
    // for a few watts.
    const share = this._plan.known ? this._share() : null;
    return { loads, share: share === null ? null : share >= 1 ? 1 : Math.min(0.99, Math.ceil(share * 100) / 100), known: this._plan.known };
  }

  // What is left before the limit; nothing when no limit is set.
  _margin() {
    const { power, limit, restore, unit, limitUnit = unit, restoreUnit = limitUnit, known, rule } = this._plan;
    if (this._config.show_margin === false || !known || (!limit && (rule || this._config.limit === undefined))) return "";
    if (!limit || power === null || limitUnit !== unit) return `<div class="line"><span class="sm">${esc(this._t("margin_unknown"))}</span></div>`;
    const left = limit - power;
    const level = left < 0 ? "shed" : left < limit * SHORT ? "limited" : "normal";
    const pct = (v) => `${Math.max(0, Math.min(100, (v / limit) * 100)).toFixed(1)}%`;
    return `<div class="s-${level}" data-key="margin"><div class="line"><span><span class="big">${esc(this._power(Math.abs(left), unit))}</span> <span>${esc(this._t(left < 0 ? "over_limit" : "margin_left"))}</span></span>${
      restore ? `<span class="sm">${esc(this._t("resumes_under", { v: this._power(restore, restoreUnit) }))}</span>` : ""
    }</div><div class="gauge" role="img" aria-label="${esc(this._statsText())}"><b style="width:${pct(power)}"></b>${restore && restoreUnit === limitUnit ? `<i style="left:${pct(restore)}"></i>` : ""}</div></div>`;
  }

  _cap({ power, value, unit, text }) {
    if (text) return text;
    return power === undefined ? `${this._num(value, { maximumFractionDigits: 1 })} ${unit}` : this._power(power);
  }

  // The state now, in a line: a measured zero is said as such, and so is a power that is not known.
  _nowText(l) {
    if (l.state === "unknown") return this._t("no_data");
    const parts = [l.power === null ? this._t("power_unknown") : this._power(l.power)];
    if (l.state === "limited" && l.cap) parts.push(this._t("capped", { v: this._cap(l.cap) }));
    if (l.state === "shed" && l.since) parts.push(this._t("shed_since", { time: this._time(l.since) }));
    if (l.met) parts.push(this._t("condition_met"));
    return parts.join(" · ");
  }

  _reason({ reason }) {
    if (!reason) return null;
    if (reason.text) return reason.text;
    if (reason.key) return this._t(reason.key);
    const { unit } = this._plan;
    return `${this._t("over", { v: this._power(reason.over, unit) })} (${this._power(reason.measured, unit)})`;
  }

  _resume({ resume }) {
    if (!resume) return null;
    return resume.text ?? (resume.key ? this._t(resume.key) : this._t("under", { v: this._power(resume.under, this._plan.unit) }));
  }

  _duration(ms) {
    const min = Math.ceil(ms / 60000);
    const part = (n, unit) => this._num(n, { style: "unit", unit });
    return [min >= 60 ? part(Math.floor(min / 60), "hour") : "", min % 60 || min < 60 ? part(min % 60, "minute") : ""].filter(Boolean).join(" ");
  }

  // The reason and the way back, only as they are given.
  _facts(l) {
    if (l.state === "normal" || l.state === "unknown") return "";
    const none = `<span class="none">${esc(this._t("not_provided"))}</span>`;
    const said = (v) => (v ? `<span>${esc(v)}</span>` : none);
    const rows = [["reason", said(this._reason(l))]];
    if (l.state !== "limited" || l.resume) rows.push(["resume", said(this._resume(l))]);
    if (l.delay) rows.push(["delay", said(this._duration(l.delay))]);
    if (l.resumeAt) rows.push(["estimated", `<em>${esc(this._t("around", { time: this._time(l.resumeAt) }))}</em>`]);
    return `<span class="facts">${rows.map(([key, value]) => `<span>${esc(this._t(key))}</span>${value}`).join("")}</span>`;
  }

  _rank(l) {
    return l.priority === null ? "?" : this._num(l.priority);
  }

  _load(l) {
    const inner = `<span class="rank">${esc(this._rank(l))}</span><span class="col"><span class="top"><span class="who"><span class="nm">${esc(l.name)}</span><span class="now">${esc(this._nowText(l))}</span></span><span class="chip">${esc(this._t(`s_${l.state}`))}</span></span>${this._facts(l)}</span>`;
    // A click opens the details of what the card reads (the power, the coordinator's state), never the load's switch.
    return l.info
      ? `<button class="tile s-${l.state}" data-key="l-${esc(l.id)}" data-action="info" data-arg="${esc(l.info)}">${inner}</button>`
      : `<div class="tile s-${l.state}" data-key="l-${esc(l.id)}">${inner}</div>`;
  }

  _overrides() {
    const list = this._plan.overrides;
    if (this._config.show_overrides === false || !list.length) return "";
    const say = (o) => [o.name, this._t(o.key), o.until ? this._t("until", { time: this._time(o.until) }) : ""].filter(Boolean).join(" · ");
    return `<div class="tile manual" data-key="manual">${svgIcon(ICONS.hand)}<div class="col"><div><span class="nm">${esc(this._t("overrides"))}</span>${list.map((o) => `<div class="sm">${esc(say(o))}</div>`).join("")}</div></div></div>`;
  }

  _lanes() {
    const w = this._window();
    const at = (ms) => `${(((ms - w.from) / (w.to - w.from)) * 100).toFixed(2)}%`;
    const zone = this._hass.locale?.time_zone === "local" ? undefined : this._hass.config?.time_zone;
    const midnight = midnightOf(w.now, zone);
    const lane = (l) => {
      const segments = segmentsOf(this._plan, l, w, midnight)
        .map((s) => `<i class="seg s-${s.state}${s.estimate || s.state === "unknown" ? " hatch" : ""}" style="left:${at(s.from)};width:${(((s.to - s.from) / (w.to - w.from)) * 100).toFixed(2)}%"></i>`)
        .join("");
      const over = l.override ? `<i class="over" style="left:${at(w.now)}${l.override.until && l.override.until < w.to ? `;right:auto;width:${(((l.override.until - w.now) / (w.to - w.from)) * 100).toFixed(2)}%` : ""}"></i>` : "";
      return `<div class="tile lane s-${l.state}" data-key="t-${esc(l.id)}"><div class="line"><span class="nm">${esc(this._rank(l))}${l.priority === null ? "" : "."} ${esc(l.name)}</span><span class="now">${esc(this._t(`s_${l.state}`))}</span></div><div class="track">${segments}${over}<i class="mark" style="left:${at(w.now)}"></i></div></div>`;
    };
    const legend = [...["normal", "limited", "shed", "waiting"].map((s) => [`s-${s}`, `s_${s}`]), ["s-shed hatch", "estimate"], ["s-unknown hatch", "s_unknown"]];
    return `<div class="lanes"><div class="axis"><span>${esc(this._time(w.from))}</span><span class="mid" style="left:37.5%">${esc(this._time((w.from + w.now) / 2))}</span><span class="at" style="left:75%">${esc(this._time(w.now))}</span><span style="left:100%">${esc(this._time(w.to))}</span></div>
      ${this._plan.loads.map(lane).join("")}
      <div class="legend">${legend.map(([cls, key]) => `<span><i class="${cls}"></i>${esc(this._t(key))}</span>`).join("")}${this._plan.loads.some((l) => l.override) ? `<span><i style="--c:var(--ls-manual)"></i>${esc(this._t("o_manual"))}</span>` : ""}</div></div>`;
  }

  _timeline() {
    if (this._config.show_timeline === false || !this._plan.loads.length) return "";
    return `<div class="fold" data-key="timeline"><button class="foldhd" data-action="fold" aria-expanded="${this._open}"><span>${esc(this._t("timeline"))}</span>${svgIcon(ICONS.chevron)}</button>${this._open ? this._lanes() : ""}</div>`;
  }

  _body() {
    const { loads, updated } = this._plan;
    if (!loads.length) return `<div class="tile s-unknown"><span class="now">${esc(this._t("no_data"))}</span></div>`;
    const head = `<div class="line sm"><span>${esc(this._t("first_shed"))}</span>${updated ? `<span>${esc(this._t("updated", { time: this._time(updated) }))}</span>` : ""}</div>`;
    return `${this._margin()}${head}${loads.map((l) => this._load(l)).join("")}${this._overrides()}${this._timeline()}`;
  }
}
