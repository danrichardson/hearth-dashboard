# Hearth

A Home Assistant dashboard in one card: four tiles (Energy, Climate, Music, House) that take the colour of what
they are doing, for phone, tablet, laptop and a wall tablet. Tap a tile to open it; tap a block for its detail.

## Use Hearth in your home

![A test house at laptop size, House open](docs/laptop.png)

That is a test house that Hearth draws from nothing but what its Home Assistant knows. Yours should come up the same way.

### Install

With [HACS](https://hacs.xyz):

1. HACS, the three dots, Custom repositories: add this repository's URL, type Integration.
2. Find Hearth in HACS and Download it. Restart Home Assistant.
3. Settings, Devices and services, Add integration, Hearth. Leave "Add a Hearth dashboard to the sidebar" ticked.

Hearth is in the sidebar, drawn from what your Home Assistant knows. No YAML, no files to copy, no dashboard
resource to add: the integration serves the card and adds it to Home Assistant's card picker, so any dashboard can
use it too (Add card, Hearth; its YAML is `type: custom:hearth-card`).

Without HACS: copy `custom_components/hearth_dashboard` into your configuration's `custom_components/`, restart, and add the
integration as in step 3.

To remove it: Settings, Devices and services, Hearth, Delete (the dashboard and its card go with it), then remove
it in HACS and restart.

The integration also adds actions the card uses for speakers, where Home Assistant has none: `hearth_dashboard.move` (move a
track in a Sonos queue), `hearth_dashboard.sleep` (read Sonos sleep timers), `hearth_dashboard.fav_remove` (remove a Sonos favorite) and
`hearth_dashboard.ma_queue`, `ma_play`, `ma_remove`, `ma_move` (Music Assistant's queue). Without Sonos or Music Assistant
they do nothing and the card does not offer them.

### What it finds on its own

Hearth reads Home Assistant and fills in each part, again whenever something is added there:
- **House**: your floors, top to bottom, and each floor's areas, three across in HA's area order. An area brings
  its doors and windows (binary sensors with device class door, garage door, opening or window), garage doors
  (covers of class garage: a tap opens HA's dialog, Hearth never moves them), locks, lights and a temperature (the
  area's own sensor, else the first there). Things with no area sit in "Elsewhere"; an area with nothing in it is
  left out.
- **Climate**: thermostats that heat are zones, each with its own control; cool-only ones are air conditioners;
  the outside temperature from the weather's device; CO2 and humidity from the first thermostat's device.
- **Music**: speakers (device class speaker, or Sonos, Cast, Music Assistant), by area. Play, pause, next and
  volume as each player allows; rooms group by dragging one onto another where the player can (Sonos, Music
  Assistant); favorites from HA's media browser.
- **Energy**: from the Energy dashboard: grid, solar, battery (charge, power, capacity) and home power where
  those sources have a power sensor; devices with a power sensor; today's grid kWh and cost (HA's own cost sensor
  too); HA's solar forecast. Without a power sensor there, no Energy tile until you write the section.
- **The resting screen** (tablets and laptops): the clock, the weather (the first weather entity with a forecast;
  daily, twice-daily or hourly), your favorites.
- Units (W or kW, C or F), the currency and the 12 or 24 hour clock come from HA.

Left out on purpose: hidden entities, diagnostic and config entities, light groups, TVs, and plain switches (a
one-tap "lights off" must not cut a fridge; make a lamp's switch a light with HA's "Switch as X").

It cannot find: your **tariff** (price bands by hour: write `energy.tariff` with `merge: true`, below), and the
**exact places** of rooms on the house picture (areas are packed three across: write `places` to draw your plan).

### The editor

Open the dashboard as an administrator, choose Edit dashboard, then Edit on the Hearth card.
The form shows the rooms and settings Hearth currently uses, including those discovered in Home Assistant.
Open Rooms: Add creates a room; each existing room has Edit and Delete controls. Choose its name, floor,
position, lights, sensors and speakers, then save the room and the card. Existing rooms stay when you add one.
These changes affect this dashboard; they do not create or delete Home Assistant areas or devices.
Energy, Climate, Music and the other sections work the same way. No YAML or rebuild is needed.
Opening or cancelling the editor changes nothing. A thing's custom display name is still set in YAML only.

### Pinning things with YAML

A section written in YAML replaces what discovery would find for it; the others are still found. `null` hides a
tile (`music: null`). `discover: false` turns finding off.

```yaml
type: custom:hearth-card
places:                         # draw the house yourself (House, Climate's rooms and Music's speakers use it)
  - name: Kitchen               # floor: upstairs | main | basement (main when left out)
    row: 0                      # row 0 at the front, columns 0 to 2
    col: 0
    doors: [binary_sensor.back_door]
    lights: [{entity: switch.kitchen_lamp, name: Lamp}]   # a switch listed here is a light
    temperature: sensor.kitchen_temperature
    speakers: [media_player.kitchen]
climate:
  zones: [{name: Upstairs, thermostat: climate.upstairs}, {name: Downstairs, thermostat: climate.downstairs}]
```

To change one thing and keep the rest, add `merge: true`: a section you write then changes the found one key by
key (a tariff added, or `battery: null`, keeps the grid and solar found), and a place with the name of one
Hearth found changes only the keys it writes, `remove: true` takes it away, a new name adds a
room, and rooms added to HA later still appear. Without it, `places` is the whole house.

```yaml
merge: true
energy:
  tariff:
    bands: [{name: Night, rate: 0.12, from: 0, to: 7}, {name: Day, rate: 0.28}, {name: Peak, rate: 0.40, from: "16:00", to: "19:00", days: weekdays}]
places:
  - {name: Living Room, row: 1, col: 2}       # moved
  - {name: Garage, remove: true}
  - {name: Shed, doors: [binary_sensor.shed_door]}
```

 A bad value is warned once in the browser's console and ignored. A thing named in
YAML that HA does not have shows as "no data", never as closed or off.

### Per device

Add these to the dashboard's address once on a device; it remembers them (`wall=0` forgets):
`wall=1` (a wall tablet: bigger targets), `room=<speaker room>` (favorites play there),
`unlock=0` (this device cannot unlock), `rest=<seconds>` (rest sooner or later), `bg=0` (no pictures behind the
clock). Pictures: the card editor's Pictures section (or a hold on a corner, Add pictures) uploads them to HA's
Media, folder `hearth` (admins only; each is shrunk to 2560 px first). `backgrounds: starter` shows the starter set
online instead: 34 public-domain paintings (Art Institute of Chicago, CC0) and 10 public-domain or CC0 photos
(Wikimedia Commons); the editor can also copy them into the folder.

### Limits

- Climate's - and + change a thermostat's setpoint; its number opens HA's own dialog.
- One house picture of three columns and up to ten rows a floor; three floors (upstairs, main, basement).
- On a small phone (360 x 584) an opened tile may scroll inside itself; some details scroll inside their box.
- English words only. Tested on fake houses, one real house and a clean Home Assistant 2026.11.3, not on yours:
  tell us what breaks (Issues).

## This repository

It holds what Home Assistant runs: the integration in `custom_components/hearth_dashboard/`, with the card already built
(`www/hearth.js`) and its font (Bricolage Grotesque, SIL Open Font License: `www/fonts/OFL.txt`). Source is in `src/`, including the vendored chart and its license/provenance. Needs Home Assistant 2026.11 or later.

## Development

Use Node.js 24: `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `npm run check`.
The build updates the installable files in `custom_components/hearth_dashboard/`. Commit those with the source.
Bump `package.json`, the lockfile and `src/version.ts` together, build, then tag `v<version>`.
GitHub validates the source, Hassfest and HACS before publishing the release.
With Docker installed, `npm run test:ha` verifies installation, setup, options and removal on a disposable Home
Assistant instance with synthetic devices. GitHub also runs this test before releasing an update.
Private home configurations and production deployment scripts are excluded.

## Updates and support

Install updates through HACS and restart Home Assistant, then reload your browser. Your saved dashboard configuration is retained.
Use the repository Issues for bugs; include HA/Hearth versions and a minimal configuration with personal details removed.
For rollback, use HACS to download the previous release and restart. Back up HA before updating.
