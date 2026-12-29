# LLamasGarage

Use **Browse** to switch between Vehicles, Bench and Shop. Press `/` to search, bookmark a card to add it to **Saved**, or use the garage icon in the vehicle toolbar to reopen the directory.

- [Electrical formulas](./bench/formulas.html) · [PNG](./bench/electrical-formulas.png) · [DC calculator](./tools.html#ohm) · [C-Table editor](./shop/table/index.html)
- [Workshop tools](./tools.html#projects) include an audio visualizer, soundboard, checklist, calculator, converter, Windows command reference and build cost comparison. Audio plays locally. Browser storage holds bookmarks, reminders, checklists and notes. The project index describes separate apps and accepts personal links. It does not launch desktop programs or connect to home devices.
- Vehicle illustrations are decorative. Use the original case logs and source links for service information.

### Adding a project

For a personal shortcut, use **Shop → Project Index**. Entries stay in your browser profile. For a public tool, add a row to the corresponding section of `data` in `assets/hub.js` with a category, name, subtitle, unique ID and relative link. Include new offline files in `sw.js`, bump its cache version and update `scripts/check-guide.js`. Run `node scripts/check-guide.js` and `node scripts/check-hub.js`.

## Parts explorer

Choose **Verification** in the simulator to inspect source coverage, search for unresolved questions and export a vehicle's reference data. Open **Parts explorer** and choose an assembly to inspect the geometry. Equipment identification and measurements still require independent confirmation.

[Verification dashboard](./index.html#vehicle=mazda-b4000-1994&section=simulator&part=vehicle&mode=parts&tab=verify) · [Mazda rear axle](./index.html#vehicle=mazda-b4000-1994&section=simulator&part=rearAxle&mode=parts&isolate=rearAxle&spread=65) · [Crank train](./index.html#vehicle=mazda-b4000-1994&section=simulator&part=rotating&mode=parts&isolate=rotating&spread=0) · [Engineering ledger](./ENGINEERING_LEDGER.md)

Choose a vehicle, open Simulator and select **Parts explorer** or **Exploded**. Choose **Inspect a documented bolt** for a service reference. On phones use **Bolt** and **Inspect**. Search across vehicles by part, code or symptom. Try P0505. The original simulator and case log remain available via **Back to garage**.

See [workshop coverage and test results](./WORKSHOP.md) for record counts, evidence limits, setup, tests and the remaining work. The model shows estimated positions. Confirm the installed equipment and read the complete service procedure before acting on a specification.

## Vehicles

Choose a vehicle to open its case log, troubleshooting guides and interactive 3D model. The Grand Caravan includes the electrical training lab.

| Vehicle | Quick links |
| --- | --- |
| [2011 Kia Sorento II (XM)](https://llamastwitchin.github.io/LLamasGarage/#vehicle=kia-sorento-2011) | [Reverse blocked](https://llamastwitchin.github.io/LLamasGarage/#vehicle=kia-sorento-2011&section=guide-content) · [Printable shift-lock checks](./assets/docs/2011-Sorento-shift-lock.pdf) · [History card 2026-12-29](./assets/docs/2011-kia-sorento-sas988-2026-12-29.png) |
| [2004 Jeep Grand Cherokee](https://llamastwitchin.github.io/LLamasGarage/#vehicle=jeep-grand-cherokee-2004) | [Laredo window checklist](./assets/docs/2004-Jeep-Laredo-Windows.pdf) |
| [1994 Mazda B4000](https://llamastwitchin.github.io/LLamasGarage/#vehicle=mazda-b4000-1994) | [Case log](https://llamastwitchin.github.io/LLamasGarage/#vehicle=mazda-b4000-1994&section=case-log) |
| [2012 Chevrolet Equinox](https://llamastwitchin.github.io/LLamasGarage/#vehicle=chevy-equinox-2012) | [Case log](https://llamastwitchin.github.io/LLamasGarage/#vehicle=chevy-equinox-2012&section=case-log) |
| [2012 Dodge Grand Caravan](https://llamastwitchin.github.io/LLamasGarage/#vehicle=dodge-grand-caravan-2012) | [Fuse reference](./assets/docs/2012-dodge-grand-caravan-tipm-reference.pdf) · [Walkthroughs](https://llamastwitchin.github.io/LLamasGarage/#vehicle=dodge-grand-caravan-2012&section=walkthroughs) |

## Sorento case

The 2.4L front-wheel-drive automatic starts in Neutral after the manual release. Drive is selectable, but the lever stops before Reverse. A tracker was connected to the brake pedal wiring. The brake lights work. The cause is unconfirmed. The guide covers brake signals, the interior 4WD 10 A fuse, shift-lock power and mechanical checks. The last NHTSA lookup listed two incomplete recalls. Keep the vehicle outside and away from structures until 23V652 is complete. Arrange professional recovery for the blocked shifter. The [29 December 2026 history card](./assets/docs/2011-kia-sorento-sas988-2026-12-29.png) is the BeenVerified paste for plate SAS988, Oklahoma: last reported mileage 77,502 in July 2018, estimated mileage 180,502, market value $4,450, and four open items (23V652, 23V877, CS2304A, CS2312). Salvage, title records, and title brands were still locked in that paste.

## Grand Caravan lab

- Orbit, pan, zoom, reset, and auto-orbit the approximate 3D minivan model.
- Switch between exterior and under-hood learning views; select labeled components and trace a simplified training path.
- Work through four clearly simulated diagnostic cases with meter, scan, wiring, repair, and verification interactions.
- Search 58 user-screenshot fuse references and consult the separate Mopar J12 cavity reference. Each row shows the screenshot index and the J/M cavity as different labels, and the printable TIPM PDF is linked from the fuse section.
- Read expanded symptom guides, including a sourced limp-home guide that separates owner-guide facts from possibilities, plus circuit lessons, owner safety notes, and print/save the guide as PDF.
- Open functional diagrams for power distribution, starting and charging, cooling, HVAC, and lighting. Each diagram says it is not an OEM wiring diagram.
- Read the NHTSA recall snapshot for this model year. Campaigns are listed with their limits. They are not a ranking of common problems.
- Walk a no-crank, rear-blower, or reopening-fuse sequence; take a practice quiz that stays on this browser; inject a simulated open fuse, open return, or high-resistance connection; and read component roles that are not connector pinouts.
- Filter the fuse list by J/M cavity, amperage, and circuit group. Save favorites and walk bookmarks in this browser only.
- Turn on the x-ray shell, high contrast, or a larger type size. Copy a link to a section. Install the page for an offline cache of the guide files.

## Accuracy and limits

The model is procedural educational geometry, not factory CAD or exact trim representation. Component placement, wiring paths, meter readings, faults, and scan results are illustrative. The guide does not connect to a vehicle. Use the vehicle's fuse-cover label and official service information for repairs. Screenshot lookup numbers are kept separate from the molded J/M fuse cavity labels.

There is no fuse crosswalk for the Jeep, B4000 or Equinox. Sorento engine-bay entries are a secondary transcription. Personal identifiers are excluded. See [vehicle profile conventions](./VEHICLE_PROFILE_SCHEMA.md).

The WebGL viewer and OrbitControls are bundled locally under `assets/`, so the page does not load third-party scripts at runtime. See [third-party notices](./assets/THIRD_PARTY_NOTICES.md) and the included MIT license.

Primary vehicle reference: [2012 Dodge Grand Caravan Owner Guide](https://vehicleinfo.mopar.com/assets/publications/en-us/Dodge/2012/Grand_Caravan/328.pdf).

## Local checks

Run `node scripts/check-guide.js` from the repository root. Serve the root with `python -m http.server 8000 --bind 127.0.0.1` and visit [the local guide](http://127.0.0.1:8000/). Local development skips offline registration. On GitHub Pages, update the cache version in both the service worker and check script when changing static assets.

Created with OpenAI Codex for LLamasTwitchin.
