// ---------------------------------------------------------------------------
// What the full card and the mini card share: their life on the page, the illustrated header and the folding. The card
// itself (what it reads, what it says) is in full-card.js.
// ---------------------------------------------------------------------------
import { ICONS } from "./core.js";
import { esc, fmtLang, svgIcon, t } from "./helpers.js";
import { sceneSvg, skyOf } from "./scene.js";
import { inDialog, morph, watchOutside } from "./shadow-dom-patching.js";
import { store } from "./store.js";
import { CARD_STYLE, COMMON_STYLE, HEADER_STYLE } from "./styles.js";

export class IllustratedCard extends HTMLElement {
  // The mini card shows its header alone until its detail button unfolds it.
  static get mini() {
    return false;
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._html = "";
    this._zoomed = false;
    // The timeline, unfolded by the user.
    this._open = false;
    this.shadowRoot.addEventListener("click", (ev) => this._click(ev));
    // A click elsewhere on the page folds back what was unfolded.
    this._onOutside = (ev) => {
      if (inDialog(ev) || !(this._zoomed || this._open)) return;
      this._zoomed = false;
      this._open = false;
      this._redraw();
    };
  }

  // 8 columns: 208 px on a phone; the folded mini card fits in 6.
  getGridOptions() {
    return this._isFolded() ? { columns: 6, min_columns: 6 } : { columns: 12, min_columns: 8 };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    if (config.loads !== undefined && !Array.isArray(config.loads)) throw new Error("`loads` must be a list");
    this._config = { ...config };
    // show_title / show_subtitle: the header's title and its power, hidden by the stylesheet (the pill stays).
    this.toggleAttribute?.("hide-title", config.show_title === false);
    this.toggleAttribute?.("hide-subtitle", config.show_subtitle === false);
    this._html = "";
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const sig = this._signature();
    if (this._sig && sig.length === this._sig.length && sig.every((v, i) => v === this._sig[i])) return;
    this._update(sig);
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    store.cards.add(this);
    (this._outsideWatch ??= watchOutside(this, (ev) => this._onOutside(ev))).on();
    // The delays and the timeline follow the clock: checked every minute.
    clearInterval(this._timer);
    this._timer = setInterval(() => this._hass && this._config && (this.hass = this._hass), 60000);
    this._update();
  }

  disconnectedCallback() {
    store.cards.delete(this);
    this._outsideWatch?.off();
    clearInterval(this._timer);
    // Left (another view, a conditional card hidden): everything folds back.
    this._open = false;
    this._zoomed = false;
  }

  // Data asked for has arrived: drawn again.
  _dataChanged() {
    if (this._hass && this._config) this._update();
  }

  _t(key, vars) {
    return t(this._hass, this._config, key, vars);
  }

  _loc() {
    return fmtLang(this._hass, this._config);
  }

  _num(n, options = {}) {
    try {
      return new Intl.NumberFormat(this._loc(), options).format(n).replace(/^-/, "−");
    } catch (_e) {
      return String(n);
    }
  }

  // A time in the language, the time zone and the clock (12 or 24 h) of Home Assistant, with its day when it is not
  // today.
  _time(ms) {
    const f = this._hass.locale?.time_format;
    const zone = this._hass.locale?.time_zone === "local" ? undefined : this._hass.config?.time_zone;
    const clock = f === "12" ? { hour12: true } : f === "24" ? { hourCycle: "h23" } : {};
    const day = (x) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(x));
    const other = day(ms) === day(this._now()) ? {} : { weekday: "short" };
    return new Intl.DateTimeFormat(this._loc(), { ...other, hour: "numeric", minute: "2-digit", ...clock, timeZone: zone }).format(new Date(ms));
  }

  _now() {
    return Date.now();
  }

  _update(sig) {
    if (!this._hass || !this._config) return;
    this._sig = sig ?? this._signature();
    this._collect();
    if (this.isConnected) this._loadData();
    const html = this._render();
    if (html === this._html) return;
    this._html = html;
    morph(this.shadowRoot, html);
  }

  // Drawn again after an action of the user, the states unchanged.
  _redraw() {
    this._update(this._sig);
  }

  _isFolded() {
    return this.constructor.mini && !this._zoomed;
  }

  // Night: forced by illustration_theme, else Home Assistant's dark theme alone (a light theme keeps the day banner
  // after sunset).
  _night() {
    const mode = this._config.illustration_theme;
    if (mode === "night") return true;
    if (mode === "day") return false;
    return !!this._hass?.themes?.darkMode;
  }

  _pill() {
    const text = esc(this._pillText());
    return `<span class="bst s-${this._level()}" role="img" title="${text}" aria-label="${text}"><span class="dot"></span><span class="txt">${text}</span></span>`;
  }

  _header() {
    const stats = this._statsText();
    const title = `<div class="badge s-${this._level()}">${svgIcon(ICONS.badge)}</div>
      <div class="titles"><div class="name">${esc(this._config.title || this._t("title"))}</div>${stats ? `<div class="stats" title="${esc(stats)}">${esc(stats)}</div>` : ""}</div>`;
    if (this._config.illustration === false) return `<div class="header${this._isFolded() ? " folded" : ""}">${title}${this._pill()}${this._zoomButton()}</div>`;
    const night = this._night();
    const [a, b] = skyOf(night);
    return `<div class="banner${night ? " night" : ""}" style="--sky-a:${a};--sky-b:${b}">${sceneSvg(this._scene(), night)}
      <div class="head">${title}</div>${this._pill()}${this._zoomButton()}</div>`;
  }

  _zoomButton() {
    if (!this.constructor.mini || this._config.zoom === false) return "";
    const z = this._zoomed;
    const label = esc(this._t(z ? "zoom_out" : "zoom_in"));
    return `<button class="tool" data-action="zoom" title="${label}" aria-label="${label}" aria-expanded="${z}">${svgIcon(z ? ICONS.collapse : ICONS.expand)}</button>`;
  }

  _render() {
    const styles = `<style>${COMMON_STYLE}${HEADER_STYLE}${CARD_STYLE}</style>`;
    const empty = this._emptyText();
    if (empty) return `${styles}<ha-card><div class="warning">${esc(empty)}</div></ha-card>`;
    return `${styles}<ha-card>${this._header()}${this._isFolded() ? "" : `<div class="content">${this._body()}</div>`}</ha-card>`;
  }

  _click(ev) {
    const { action, arg } = ev.composedPath().find((n) => n.dataset?.action)?.dataset ?? {};
    if (action === "info") this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: arg }, bubbles: true, composed: true }));
    if (action !== "zoom" && action !== "fold") return;
    if (action === "zoom") this._zoomed = !this._zoomed;
    this._open = action === "fold" && !this._open;
    this._redraw();
  }
}
