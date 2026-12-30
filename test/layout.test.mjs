// Browser test (Chromium through Playwright) of the cards' layout: at their minimum width (8 columns of a sections view
// on a phone for the full card, 6 for the mini card) and wider, in long languages and both themes, with and without the
// illustration: nothing leaves the card, the title, the pill, the button and the house do not overlap, the names are
// whole, and ten updates of hass neither rebuild the nodes nor move the page.
// Skipped when Playwright or Chromium is not installed, except in CI, where it must run.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import { LIMITS, WRITTEN } from "../scripts/screenshots/list.mjs";
import { NOW } from "../scripts/screenshots/mock.mjs";
import { source } from "./source.mjs";

const src = source;
const mock = `{\n${readFileSync(new URL("../scripts/screenshots/mock.mjs", import.meta.url), "utf8").replace(/^export /gm, "")}\nwindow.mockHass = mockHass;\n}`;
const THEMES = {
  light: { "--card-background-color": "#fff", "--primary-text-color": "#212121", "--secondary-text-color": "#727272", "--secondary-background-color": "#f1f1f1" },
  dark: { "--card-background-color": "#1c1c1c", "--primary-text-color": "#e1e1e1", "--secondary-text-color": "#9b9b9b", "--secondary-background-color": "#282828" },
};
const HA_CARD = `customElements.define("ha-card", class extends HTMLElement { constructor() { super();
  this.attachShadow({ mode: "open" }).innerHTML = "<style>:host{display:block;overflow:hidden;background:var(--card-background-color);color:var(--primary-text-color)}</style><slot></slot>"; } });`;

let browser;
let skip = false;
before(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  } catch (err) {
    if (process.env.CI) throw err;
    skip = `Chromium not available: ${err.message.split("\n")[0]}`;
  }
});
after(() => browser?.close());

const open = async () => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, locale: "en-US", timezoneId: "UTC" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.setFixedTime(new Date(NOW));
  await page.setContent("<!doctype html><body style='margin:0;font-family:Roboto,Arial,sans-serif'></body>");
  for (const content of [HA_CARD, mock, src]) await page.addScriptTag({ content });
  return { page, errors };
};

const measure = async (cases) => {
  const { page, errors } = await open();
  const out = await page.evaluate(
    async ({ cases, THEMES }) => {
      const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const out = [];
      for (const c of cases) {
        const box = document.createElement("div");
        box.style.cssText = `width:${c.width}px;${Object.entries(THEMES[c.theme]).map(([k, v]) => `${k}:${v}`).join(";")}`;
        document.body.appendChild(box);
        const el = document.createElement(c.type);
        el.setConfig({ type: `custom:${c.type}`, language: c.lang, ...c.config });
        el.hass = window.mockHass({ dark: c.theme === "dark", ...c.hass });
        box.appendChild(el);
        const sr = el.shadowRoot;
        for (const sel of c.clicks ?? []) sr.querySelector(sel).dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, detail: 1 }));
        await frame();
        const rect = (n) => n.getBoundingClientRect();
        const card = rect(sr.querySelector("ha-card"));
        const shown = (n) => n.getClientRects().length > 0 && rect(n).width > 0;
        const leaves = [...sr.querySelectorAll("ha-card *")].filter((n) => shown(n) && !n.closest("svg") && n.children.length === 0 && n.textContent.trim());
        const outside = [...sr.querySelectorAll("ha-card *")].filter((n) => shown(n) && !n.closest(".scene") && (rect(n).right > card.right + 0.5 || rect(n).left < card.left - 0.5)).map((n) => `${n.className?.baseVal ?? n.className}: ${n.textContent.slice(0, 40)}`);
        // The header: its title, its power, its pill, its button and the wall of the house, side by side.
        const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
        const parts = [".name", ".stats", ".bst", ".tool", ".badge"].map((s) => [s, sr.querySelector(s)]).filter(([, n]) => n && shown(n));
        const overlaps = parts.flatMap(([a, x], i) => parts.slice(i + 1).filter(([, y]) => hit(rect(x), rect(y))).map(([b]) => `${a} ${b}`));
        const banner = sr.querySelector(".banner");
        const house = banner ? parseFloat(getComputedStyle(sr.querySelector(".scene")).left) + 1380 : null;
        const under = banner && house < card.width - 1 ? parts.filter(([s, n]) => [".name", ".stats"].includes(s) && rect(n).right - card.left > house + 0.5).map(([s]) => s) : [];
        const text = sr.querySelector(".bst .txt");
        out.push({
          outside, overlaps, under,
          cut: [...sr.querySelectorAll(".content .nm, .content .now, .chip, .big, .facts > *")].filter((n) => shown(n) && n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== "inline").map((n) => n.textContent),
          small: leaves.filter((n) => parseFloat(getComputedStyle(n).fontSize) < 11).map((n) => n.textContent),
          name: rect(sr.querySelector(".name")).width,
          pill: text && shown(text) ? text.scrollWidth - text.clientWidth : 0,
          badge: [Math.round(rect(sr.querySelector(".badge")).width), Math.round(rect(sr.querySelector(".badge")).height)],
          height: banner ? rect(banner).height : null,
          strip: banner && !sr.querySelector(".content") ? card.bottom - rect(banner).bottom : 0,
        });
        box.remove();
      }
      return out;
    },
    { cases, THEMES },
  );
  await page.close();
  assert.deepEqual(errors, []);
  return out;
};

const LANGS = ["en", "fr", "de", "el", "sr", "lv", "hu", "pt", "ru"];
const matrix = (variants, widths) => variants.flatMap((v) => LANGS.flatMap((lang) => ["light", "dark"].flatMap((theme) => widths.map((width) => ({ ...v, lang, theme, width })))));

test("nothing leaves the card, nothing overlaps in the header, the names are whole", { timeout: 300000 }, async (t) => {
  if (skip) return t.skip(skip);
  const full = "load-shedding-card";
  const mini = "load-shedding-mini-card";
  const fold = ['[data-action="fold"]'];
  const cases = [
    ...matrix([{ type: full, config: {} }, { type: full, config: WRITTEN, clicks: fold }, { type: full, config: { illustration: false } }], [208, 245, 300, 340, 380, 412, 560, 1100]),
    ...matrix([{ type: full, config: LIMITS }, { type: full, config: { ...LIMITS, layout: "grid" } }], [208, 300, 399, 400, 480]),
    ...matrix([{ type: full, config: {}, hass: { state: "forced" }, clicks: fold }], [208, 320, 480]),
    ...matrix([{ type: mini, config: WRITTEN }, { type: mini, config: { illustration: false } }], [156, 208, 262, 300, 340, 400, 560]),
    ...matrix([{ type: mini, config: {}, clicks: ['[data-action="zoom"]'] }], [208, 300, 480]),
  ];
  const results = await measure(cases);
  const bad = [];
  results.forEach((r, i) => {
    const c = cases[i];
    const at = `${c.type} ${c.config === WRITTEN ? "written" : JSON.stringify(c.config)} ${c.lang} ${c.theme} ${c.width}px`;
    for (const k of ["outside", "overlaps", "under", "cut", "small"]) if (r[k].length) bad.push(`${k} ${JSON.stringify(r[k])}: ${at}`);
    if (r.name < 24) bad.push(`title ${r.name}px: ${at}`);
    if (r.badge.join() !== "40,40") bad.push(`badge ${r.badge}: ${at}`);
    if (r.height !== null && r.height !== 90) bad.push(`banner ${r.height}px: ${at}`);
    if (Math.abs(r.strip) > 0.5) bad.push(`strip under the ground ${r.strip}px: ${at}`);
    if (["en", "fr"].includes(c.lang) && c.width >= 208 && r.pill > 0) bad.push(`pill cut by ${r.pill}px: ${at}`);
  });
  assert.deepEqual(bad, []);
});

test("ten updates neither rebuild the nodes nor change the height", { timeout: 60000 }, async (t) => {
  if (skip) return t.skip(skip);
  const { page, errors } = await open();
  const r = await page.evaluate(async (config) => {
    const el = document.createElement("load-shedding-card");
    el.setConfig({ type: "custom:load-shedding-card", ...config });
    el.hass = window.mockHass();
    document.body.appendChild(el);
    const nodes = [...el.shadowRoot.querySelectorAll(".tile")];
    const height = el.offsetHeight;
    for (let i = 1; i <= 10; i++) {
      const hass = window.mockHass();
      hass.states["sensor.dryer_power"].state = String(2100 + i * 10);
      el.hass = hass;
      await new Promise((f) => requestAnimationFrame(f));
    }
    const after = [...el.shadowRoot.querySelectorAll(".tile")];
    return { same: nodes.length === after.length && nodes.every((n, i) => n === after[i]), moved: el.offsetHeight - height, text: after[3].textContent };
  }, WRITTEN);
  await page.close();
  assert.deepEqual(errors, []);
  assert.ok(r.same);
  assert.equal(r.moved, 0);
  assert.match(r.text, /2\.2 kW/);
});

// Safari has no scroll anchoring: what is read below the card stays only if the card sees to it.
const below = (anchor) => async (page, config) => {
  await page.evaluate(
    ({ config, anchor }) => {
      document.documentElement.style.overflowAnchor = anchor;
      const el = document.createElement("load-shedding-card");
      el.setConfig({ type: "custom:load-shedding-card", ...config });
      el.hass = window.mockHass();
      const text = Object.assign(document.createElement("div"), { id: "below", textContent: "below" });
      text.style.height = "3000px";
      document.body.append(el, text);
      el.shadowRoot.querySelector('[data-action="fold"]').click();
      scrollTo(0, text.getBoundingClientRect().top + scrollY - 300);
    },
    { config, anchor },
  );
  await page.waitForTimeout(100);
};
const topOf = (page) => page.evaluate(() => Math.round(document.getElementById("below").getBoundingClientRect().top));

test("a click below the open timeline folds it without moving what is read there", { timeout: 60000 }, async (t) => {
  if (skip) return t.skip(skip);
  for (const anchor of ["none", "auto"]) {
    const { page, errors } = await open();
    await below(anchor)(page, WRITTEN);
    const top = await topOf(page);
    await page.mouse.click(50, 500);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => document.querySelector("load-shedding-card")._open), false);
    assert.ok(Math.abs((await topOf(page)) - top) <= 1, `${anchor}: moved from ${top} to ${await topOf(page)}`);
    assert.deepEqual(errors, []);
    await page.close();
  }
});

test("a coordinator away for a moment leaves the card as it was; what stays away is said", { timeout: 60000 }, async (t) => {
  if (skip) return t.skip(skip);
  const { page, errors } = await open();
  const r = await page.evaluate(
    async (written) => {
      const out = [];
      const timers = [];
      const real = window.setTimeout;
      window.setTimeout = (f, ms, ...a) => (ms === 30000 ? timers.push(f) : real(f, ms, ...a));
      for (const config of [{}, written]) {
        const el = document.createElement("load-shedding-card");
        el.setConfig({ type: "custom:load-shedding-card", ...config });
        el.hass = window.mockHass();
        document.body.appendChild(el);
        const before = [el.offsetHeight, el.shadowRoot.textContent];
        const gone = window.mockHass();
        for (const id of Object.keys(gone.states)) if (/shedding|status|house_power/.test(id)) gone.states[id] = { ...gone.states[id], state: "unavailable", attributes: {} };
        el.hass = gone;
        const during = [el.offsetHeight, el.shadowRoot.textContent];
        for (const f of timers.splice(0)) f();
        const over = el.shadowRoot.textContent;
        el.hass = window.mockHass();
        out.push({ same: before.join() === during.join(), told: /No data|Unknown/.test(over), back: el.offsetHeight === before[0], pending: timers.length });
        el.remove();
      }
      return out;
    },
    WRITTEN,
  );
  await page.close();
  assert.deepEqual(errors, []);
  assert.deepEqual(r, [{ same: true, told: true, back: true, pending: 0 }, { same: true, told: true, back: true, pending: 0 }]);
});

test("a power that changes redraws neither the picture nor the styles", { timeout: 60000 }, async (t) => {
  if (skip) return t.skip(skip);
  const { page, errors } = await open();
  const r = await page.evaluate(async (config) => {
    const el = document.createElement("load-shedding-card");
    el.setConfig({ type: "custom:load-shedding-card", ...config });
    el.hass = window.mockHass();
    document.body.appendChild(el);
    const read = [];
    const inner = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
    Object.defineProperty(HTMLTemplateElement.prototype, "innerHTML", { configurable: true, get: inner.get, set(v) { read.push(v.length); inner.set.call(this, v); } });
    const paint = () => el.shadowRoot.querySelector(".scene").outerHTML;
    const picture = paint();
    const next = (id, state) => {
      const hass = window.mockHass();
      hass.states[id].state = String(state);
      el.hass = hass;
    };
    next("sensor.dryer_power", 2600);
    const kept = paint() === picture && el.shadowRoot.querySelector("style").textContent.length > 1000;
    next("sensor.dryer_status", "suspended");
    const redrawn = paint() !== picture;
    next("sensor.dryer_status", "normal");
    return { read: read[0], kept, redrawn, back: paint().length === picture.length };
  }, WRITTEN);
  await page.close();
  assert.deepEqual(errors, []);
  assert.ok(r.read < 12000, `${r.read} characters read again`);
  assert.deepEqual([r.kept, r.redrawn, r.back], [true, true, true]);
});
