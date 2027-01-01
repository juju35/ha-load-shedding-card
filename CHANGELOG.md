# Changelog

## 1.2.0 - 2027-01-02

### Features
- **`power_max_age`**: a power of the house received too long ago no longer gives a margin. The card says *Margin unknown*, with the last reading and its time; what the coordinator decides does not change. `power_updated` names the meter, or the time of its last reading. Off by default, in YAML and in the visual editor (#19).

## 1.1.1 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Fixes
- **Header icon**: the card now shows a Material Design icon, as on the other cards.

## 1.1.0 - 2026-12-30

### Features
- **A limit per load** (`limit`): a bar shows what the load draws against it, and whether it keeps to it while it is limited, for the dimming a grid operator asks for (§ 14a EnWG in Germany) or any appliance held under a power (#9)
- **Grid** (`layout: grid`): the loads side by side, on two columns
- `show_order: false` hides the numbers of the loads, when they are not shed one after the other
- **Header**: a battery and an air conditioning have a room of their own, found from the name of the load or set with `kind`
- The `grid_dimming` rule of House Rules, from its next version, is shown like a load shedding one

## 1.0.4 - 2026-12-30

### Fixes
- The page no longer jumps when House Rules or another coordinator reloads, or when Home Assistant restarts: what the card showed stays for 30 seconds at most, instead of a card that empties and comes back
- **Timeline**: a click further down the page folds it without moving what you are reading, in Safari and the iOS app too

### Performance
- A new power only updates the figures: the house is drawn again when a load changes state or the margin moves, not at each measure. Much less work on a phone or a wall tablet
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.3 - 2026-12-28

### Fixes
- **Margin**: a `power` in kW and a `limit` in kVA, or the other way round, each keep their unit (*3 kW / 12 kVA*), and the margin says *Margin unknown* instead of subtracting one from the other (#6).
- A `power`, `limit` or `restore_below` without a unit takes the unit of the others.

## 1.0.2 - 2026-12-27

### Fixes
- **Header**: the car of the picture is a new, more detailed green one.
- **Header**: the whole picture is redrawn with more detail, by day and by night: higher rooms, every appliance, the meter and the grid. The appliance of a load that is shed stays easier to see in its dark room.

## 1.0.1 - 2026-12-24

### Fixes

- A load limited in amperes said « capped at 6 W »: `cap` now keeps the unit of its entity (`6 A`, `50 %`) or the text written there (#1)
- A sensor that is not a power (a current in A) given as `power`, `limit` or `restore_below` was read as watts: it is now unknown

## 1.0.0 - 2026-12-24

### Features

- First version: `custom:load-shedding-card` and `custom:load-shedding-mini-card`, read-only, for the load shedding rules of House Rules or any coordinator that gives its decisions as entities
- The loads in the order they are shed, each normal, limited, shed or waiting to resume
- The reason, the resume condition, the delay and the estimate, only when they are given; an estimate is said as such
- A value that is not known is never shown as a zero
- The margin before the limit, the manual overrides and a timeline of the last hours
- Illustrated header: a house in section, a room per load, whose light follows its state, by day and by night
- 22 languages
