// ---------------------------------------------------------------------------
// Visual editors (ha-form)
// ---------------------------------------------------------------------------
import { lang, t } from "./helpers.js";
import { rulesOf } from "./house-rules.js";

// Options on by default (left out of the YAML while on).
export const ON_BY_DEFAULT = ["show_title", "show_subtitle", "show_margin", "show_overrides", "show_timeline", "show_order", "illustration", "animations", "zoom"];
export const DEFAULTS = { illustration_theme: "auto", layout: "list", hours: 3 };
// The options whose name is said with a text of the card.
const LABELS = { title: "ed_title", entity: "ed_rule", hours: "ed_hours", show_margin: "ed_margin", show_overrides: "overrides", show_timeline: "timeline", layout: "ed_layout", power_max_age: "ed_max_age", power_updated: "ed_updated" };
export const LANGUAGES = [
  ["en", "English"], ["fr", "Français"], ["de", "Deutsch"], ["es", "Español"], ["sr", "Српски"], ["sr-Latn", "Srpski (latinica)"],
  ["it", "Italiano"], ["nl", "Nederlands"], ["pt", "Português (Portugal)"], ["pl", "Polski"], ["ro", "Română"], ["da", "Dansk"],
  ["sv", "Svenska"], ["bg", "Български"], ["ru", "Русский"], ["uk", "Українська"], ["hu", "Magyar"], ["sk", "Slovenčina"],
  ["cs", "Čeština"], ["sl", "Slovenščina"], ["lv", "Latviešu"], ["el", "Ελληνικά"],
];

export class LoadSheddingCardEditor extends HTMLElement {
  static get mini() {
    return false;
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  // The rules to pick from, and the one already set even if it is unavailable now.
  _rules() {
    return [...new Set([...rulesOf(this._hass), this._config.entity].filter(Boolean))].sort();
  }

  _schema() {
    const tr = (k) => t(this._hass, this._config, k);
    const toggles = ["show_title", "show_subtitle", "show_margin", "show_overrides", "show_timeline", "show_order", "illustration", "animations"];
    if (this.constructor.mini) toggles.push("zoom");
    return [
      { name: "title", selector: { text: {} } },
      // Loads written in the YAML take the place of a rule.
      ...(this._config.loads?.length ? [] : [{ name: "entity", selector: { entity: { include_entities: this._rules() } } }]),
      {
        type: "grid",
        name: "",
        schema: [
          { name: "hours", selector: { number: { min: 1, max: 24, step: 1, mode: "box", unit_of_measurement: "h" } } },
          {
            name: "layout",
            selector: { select: { mode: "dropdown", options: ["list", "grid"].map((v) => ({ value: v, label: tr(`layout_${v}`) })) } },
          },
          {
            name: "illustration_theme",
            selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((v) => ({ value: v, label: tr(`theme_${v}`) })) } },
          },
        ],
      },
      { name: "power_max_age", selector: { number: { min: 0, max: 86400, step: 1, mode: "box", unit_of_measurement: "s" } } },
      { name: "power_updated", selector: { entity: {} } },
      { type: "grid", name: "", schema: toggles.map((name) => ({ name, selector: { boolean: {} } })) },
      {
        name: "language",
        selector: { select: { mode: "dropdown", options: [{ value: "", label: tr("lang_auto") }, ...LANGUAGES.map(([value, label]) => ({ value, label }))] } },
      },
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const config = { ...ev.detail.value };
        for (const [k, v] of Object.entries(config)) {
          // A minimal YAML: no empty values, no options left at their default.
          if (
            v === "" ||
            v === undefined ||
            v === null ||
            (ON_BY_DEFAULT.includes(k) && v === true) ||
            (k in DEFAULTS && DEFAULTS[k] === v)
          )
            delete config[k];
        }
        this._config = config;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    const data = { ...DEFAULTS, ...this._config };
    for (const k of ON_BY_DEFAULT) if (data[k] === undefined) data[k] = true;
    this._form.hass = this._hass;
    // hass is pushed on every state change while the editor is open: data and schema are set again only when they
    // changed, so that the form does not redraw each time.
    const dataKey = JSON.stringify(data);
    if (dataKey !== this._dataKey) {
      this._dataKey = dataKey;
      this._form.data = data;
    }
    // The schema carries translated option labels: it is set again when they change too, e.g. once the language's
    // translations have loaded after a first render in English (scripts/i18n-split.mjs), with a new label function so
    // that the field names are translated again as well.
    const schema = this._schema();
    const schemaKey = JSON.stringify([lang(this._hass, this._config), schema]);
    if (schemaKey !== this._schemaKey) {
      this._schemaKey = schemaKey;
      this._form.computeLabel = (s) => t(this._hass, this._config, LABELS[s.name] || s.name);
      this._form.schema = schema;
    }
  }
}

export class LoadSheddingMiniCardEditor extends LoadSheddingCardEditor {
  static get mini() {
    return true;
  }
}
