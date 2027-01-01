# ha-load-shedding-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-load-shedding-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-load-shedding-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-load-shedding-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-load-shedding-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-load-shedding-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-load-shedding-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-load-shedding-card)](https://github.com/juju35/ha-load-shedding-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-load-shedding-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/images/icon.svg" alt="Load Shedding Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-load-shedding-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://github.com/juju35/ha-house-rules"><img src="https://raw.githubusercontent.com/juju35/ha-house-rules/main/custom_components/house_rules/brand/icon.png" alt="House Rules" height="48"></a>
</p>

What your **energy coordinator** decides, made readable in Home Assistant: the loads **in the order they are shed**, what is **limited, shed or waiting to resume**, **why**, and **when it resumes**, under a house whose rooms go dark with their load.

The cards are **read-only**: they show decisions, they take none. What the coordinator does not say is shown as such, never guessed.

They work on top of the load shedding rules of [House Rules](https://github.com/juju35/ha-house-rules), or of any integration or automation that gives its decisions as entities.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-load-shedding-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Load Shedding Card](#load-shedding-card) | `custom:load-shedding-card` | The margin, the loads and the reasons, the overrides, the timeline |
| [Load Shedding Mini Card](#load-shedding-mini-card) | `custom:load-shedding-mini-card` | The house at a glance, with a zoom to the full card |

| Load Shedding Card | Load Shedding Mini Card |
|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card.png" alt="Load shedding card" width="400"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card.png" alt="Load shedding mini card" width="380"></picture> |

## Features

- Visual editor for both cards; options left at their default are kept out of the YAML
- Light and dark themes, `prefers-reduced-motion` honoured (everything stays still)
- French, English, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
- No external dependency: the house, its appliances and the icons are drawn in SVG

### Load Shedding Card

- **A tile per load**, the first one shed at the top: its power, its state (normal, limited, shed, waiting to resume, unknown)
- **The reason, the resume condition and the delay**, when the coordinator gives them; « Not provided » otherwise
- **An estimate is said as one**: « around 19:25, not guaranteed »
- **Unknown is not zero**: `0 W` is a measure; a value that is missing says « Power unknown », and a load without data is outlined in dashes
- **The margin** before the limit, with a mark at the power the loads resume under
- **A limit per load**: a bar shows what the load draws against its own limit, and whether it keeps to it while it is limited. Made for the dimming a grid operator asks for (§ 14a EnWG in Germany), or for any appliance held under a power
- **A list or a grid**: `layout: grid` puts the loads side by side
- **Manual overrides** in effect, with their end when it is known
- **Decision timeline**, folded: what each load went through over the last hours, hatched where nothing is known and for what is only estimated
- The header follows the loads: the room of a load that is shed goes dark and its cable is cut, a limited one is dimmed. It shows the four that matter most
- A click on a load opens the details of its power sensor or of the sensor of its state, never its switch

### Load Shedding Mini Card

- The same header, alone
- A detail button that unfolds the full card; a click anywhere outside folds it back

## Supported integrations

| Integration | What the cards show |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-house-rules/main/custom_components/house_rules/brand/icon.png" alt="" width="16"> [House Rules](https://github.com/juju35/ha-house-rules) | Its `load_shedding` rule, found by itself: the loads and their order, those shed and since when, the reason, the power they resume under, the loads kept on by hand, the rule paused, off or in dry run, and the day's journal |
| <img src="https://raw.githubusercontent.com/juju35/ha-house-rules/main/custom_components/house_rules/brand/icon.png" alt="" width="16"> [House Rules](https://github.com/juju35/ha-house-rules) | Its `grid_dimming` rule, when there is no `load_shedding` one or when it is picked: each group with the signal of the grid operator, its power, its limit and since when |
| Any coordinator | The loads listed in `loads`, from the entities that give their state, reason, delay… |

## Prerequisites

- Home Assistant 2026.11 or later
- A load shedding rule in House Rules, or a coordinator whose decisions are in entities or attributes
- The recorder, for the timeline of the loads listed in `loads`

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-load-shedding-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-load-shedding-card` — Category: **Dashboard** (Lovelace)
3. Open **Load Shedding Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you (`/local/community/ha-load-shedding-card/load-shedding-card.js`); the single file provides both cards.

### Manual

1. Download `load-shedding-card.js` and the `load-shedding-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-load-shedding-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/load-shedding-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Edit a dashboard, click **Add card** and search for **Load Shedding Card** or **Load Shedding Mini Card**. The mini card's editor also has the full card's options, used by its unfolded view. The rule is picked among the load shedding rules of House Rules. `loads`, `power`, `limit` and `restore_below` are set in YAML only.

### Minimal

```yaml
type: custom:load-shedding-card
```

```yaml
type: custom:load-shedding-mini-card
```

With a House Rules rule that sheds loads, that is all: the rule is found by itself. With several rules, name the one to show:

```yaml
type: custom:load-shedding-card
entity: sensor.load_shedding_state
```

### Any coordinator

List the loads in the order they are shed. Only `state` is needed; each other line adds what your coordinator gives:

```yaml
type: custom:load-shedding-card
power: sensor.house_power
limit: 9000
restore_below: 7500
loads:
  - name: EV charger
    kind: ev
    state: sensor.wallbox_status
    power: sensor.wallbox_power
    reason: sensor.wallbox_status.reason
    resume: Under 7.5 kVA for 5 min
    resume_at: sensor.wallbox_resume
  - name: Water heater
    state: binary_sensor.water_heater_shed
    states:
      shed: "on"
      normal: "off"
    delay: sensor.water_heater_minimum_off
  - name: Heat pump
    state: sensor.heat_pump_status
    cap: number.heat_pump_max_power
    override: input_boolean.heat_pump_override
    override_until: input_datetime.heat_pump_override_until
```

Wherever a value is expected, write an entity (`sensor.x`), one of its attributes (`sensor.x.reason`) or the value itself.

### A limit per load

Give a load its `limit`, and `state` the signal that puts it in effect. The bar turns red while the load is limited and draws more. The numbers mean nothing when the loads are not shed one after the other: `show_order: false` hides them.

```yaml
type: custom:load-shedding-card
title: Grid dimming
layout: grid
show_order: false
loads:
  - name: Heat pump
    state: binary_sensor.heat_pump_signal
    states: {limited: "on", normal: "off"}
    power: sensor.heat_pump_power
    limit: 4800
  - name: Wallbox
    state: binary_sensor.wallbox_signal
    states: {limited: "on", normal: "off"}
    power: sensor.wallbox_power
    limit: 4200
```

The card only shows whether the limit is kept: it neither dims the loads nor keeps a proof of it.

### Keys of a load

| Key of a load | Description |
|---|---|
| `state` | What the coordinator says of the load. Understood as they are: `normal`, `ok`, `allowed`, `running`; `limited`, `throttled`, `reduced`; `shed`, `suspended`, `paused`; `waiting`, `pending`, `resuming`. Any other word is unknown until `states` explains it |
| `states` | Your coordinator's words, one or a list for each of `normal`, `limited`, `shed` and `waiting` |
| `name` | Its name; the entity's by default |
| `kind` | Its picture: `ev`, `water_heater`, `heat_pump`, `air_conditioner`, `battery`, `radiator`, `dryer`, `washer`, `dishwasher`, `oven`, `pool` or `plug`; found from the name by default |
| `entity` | The load itself, for its name and picture |
| `priority` | Its place, when it is not the one in the list; shown « ? » when its entity gives none |
| `power` | The power it draws (W, kW, VA or kVA); a current in A is not a power and says « Power unknown » |
| `cap` | What it is limited to: a power, or a value in the unit of its entity (`6 A`, `50 %`) |
| `limit` | The power it must stay under while it is limited: a number in the unit of its `power`, or an entity. In W with a `power` in VA, or the other way round, the bar is left out |
| `reason` | Why it is limited, shed or waiting |
| `resume` | What it waits for to resume |
| `delay` | How long is left at least: minutes, a duration sensor, or the time it ends |
| `resume_at` | The estimated time it resumes, shown as an estimate |
| `since` | When it was shed; the last change of `state` by default |
| `override` | On while someone overrides the coordinator |
| `override_until` | When the override ends |

### Full options

```yaml
type: custom:load-shedding-card
title: Load shedding
show_title: true
show_subtitle: true
show_margin: true
show_overrides: true
show_timeline: true
layout: list
show_order: true
hours: 3
illustration: true
illustration_theme: auto
language: en
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `entity` | both | Auto | The state sensor of a House Rules `load_shedding` rule; the first one found by default. Not used with `loads` |
| `loads` | both | — | **YAML only.** The loads of another coordinator, in the order they are shed (see above) |
| `power` | both | — | **YAML only**, with `loads`. The power of the house (W, kW, VA or kVA). In W with a `limit` in VA, or the other way round, each keeps its unit and the margin says « Margin unknown »: one does not give the other |
| `limit` | both | — | **YAML only**, with `loads`. The power not to exceed: a number in the unit of `power`, or an entity |
| `restore_below` | both | — | **YAML only**, with `loads`. The power the loads resume under: a number in the unit of `limit`, or an entity |
| `power_max_age` | both | — (no limit) | Seconds (or `HH:MM:SS`) past which the power of the house no longer tells the margin: « Margin unknown », with the last reading and its time. What the coordinator decides does not change. The same value received again counts as a new reading |
| `power_updated` | both | The `power` entity, or the rule | With `power_max_age`, what tells when the power was last read: the meter itself, or an entity or attribute that holds the time (`sensor.meter.last_seen`). Set it with a House Rules rule, whose sensor also changes with its loads. While it is unknown, so is the margin |
| `title` | both | `Load shedding` | Card title |
| `show_title` | both | `true` | Show the title in the header; the status pill stays |
| `show_subtitle` | both | `true` | Show the power under the title |
| `show_margin` | both | `true` | The margin before the limit |
| `show_overrides` | both | `true` | The manual overrides in effect |
| `show_timeline` | both | `true` | The decision timeline |
| `layout` | both | `list` | `list`, or `grid`: the loads side by side, on two columns (one on a narrow card), without the reason and the resume condition |
| `show_order` | both | `true` | The numbers of the loads, in the order they are shed |
| `hours` | both | `3` | Hours in the timeline, a quarter of them after now (24 at most) |
| `illustration` | both | `true` | The illustrated header; `false` for a classic header with a round icon |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | `auto` (night with a dark theme, day with a light theme), `day` or `night` |
| `zoom` | mini | `true` | Detail button at the top right: unfolds the full card and back (`false` removes it) |
| `language` | both | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` |

## Screenshots

### Animations

A 6-second loop: the current flows from the grid to the house. With `prefers-reduced-motion`, everything stays still.

A load shed, one waiting to resume, one limited, one normal:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/banner.gif" alt="header animation, loads shed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/banner-dark.gif" alt="header animation, loads shed, dark theme" width="400"> |

Every load normal:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/banner-normal.gif" alt="header animation, every load normal" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/banner-normal-dark.gif" alt="header animation, every load normal, dark theme" width="400"> |

### Load Shedding Card

Every state, from loads listed in `loads`:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card.png" alt="load shedding card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-dark.png" alt="load shedding card, dark theme" width="400"> |

The timeline unfolded:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-timeline.png" alt="load shedding card, timeline unfolded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-timeline-dark.png" alt="load shedding card, timeline unfolded, dark theme" width="400"> |

A House Rules rule, two loads shed, the last one about to resume:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-house-rules.png" alt="load shedding card, House Rules" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-house-rules-dark.png" alt="load shedding card, House Rules, dark theme" width="400"> |

Nothing shed:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-normal.png" alt="load shedding card, nothing shed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-normal-dark.png" alt="load shedding card, nothing shed, dark theme" width="400"> |

The power of the house received too long ago (`power_max_age`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-old-reading.png" alt="load shedding card, margin unknown and the last reading" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-old-reading-dark.png" alt="load shedding card, margin unknown and the last reading, dark theme" width="400"> |

Loads with their own limit:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-limits.png" alt="loads with their own limit" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-limits-dark.png" alt="loads with their own limit, dark theme" width="400"> |

The same in a grid (`layout: grid`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-limits-grid.png" alt="loads with their own limit, in a grid" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-limits-grid-dark.png" alt="loads with their own limit, in a grid, dark theme" width="400"> |

Classic header (`illustration: false`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-classic.png" alt="classic header" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/card-classic-dark.png" alt="classic header, dark theme" width="400"> |

### Load Shedding Mini Card

Every state:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card.png" alt="mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card-dark.png" alt="mini card, dark theme" width="380"> |

Nothing shed:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card-normal.png" alt="mini card, nothing shed" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card-normal-dark.png" alt="mini card, nothing shed, dark theme" width="380"> |

Every load shed, on a red day:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card-shed.png" alt="mini card, every load shed" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card-shed-dark.png" alt="mini card, every load shed, dark theme" width="380"> |

The coordinator unavailable:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card-unknown.png" alt="mini card, coordinator unavailable" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-load-shedding-card/main/screenshots/mini-card-unknown-dark.png" alt="mini card, coordinator unavailable, dark theme" width="380"> |

## How it works

### What the cards say, and what they do not

The cards repeat what the coordinator gives. A reason, a condition or a delay that is missing is « Not provided »; a state they do not know is « Unknown ». An estimate that is already past is left out. While the entities of the coordinator are away for a moment (it reloads, Home Assistant restarts), what was known stays for 30 seconds at most; then they say « Unknown ».

### With House Rules

- **The order** is the one of the rule's `loads`.
- **The reason** comes from the rule: the period of its `during` option, or the power it wrote in its journal when it cut the load, if that was above its limit.
- **Waiting to resume**: the last load cut, once the house draws less than `restore_below`, since the rule gives it back first; not while the rule is paused, off or stopped by a condition. How long it still waits is not given by the rule.
- **The power of a load** is the one of the power sensor of the same device, when there is one.
- **The timeline** follows the rule's journal, which starts again at midnight: what came before is hatched. House Rules has no « limited » state.

### With other coordinators

The timeline comes from the history of the `state` entities. The estimate drawn after now is `resume_at`, or else `delay`.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/load-shedding-card.js and stamps the version of package.json
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests, and the browser layout tests (Chromium through Playwright)
npm run screenshots  # renders the cards with mock data (scripts/screenshots/mock.mjs) into screenshots/, and the animation GIFs (needs ffmpeg)
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built file to the release, which is where the Marketplace installs it from. The **Screenshots** workflow renders the captures again on every pull request that changes the sources and commits them to its branch.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-load-shedding-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `load-shedding-card.js` and its translation files

## Translations

The cards follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-load-shedding-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
