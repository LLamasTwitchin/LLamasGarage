# LLamasGarage engineering ledger

## v43 review · 2026-12-29

Local review based on v41 (0423746) and the unpublished v42 changes listed below. Cache key `llamasgarage-v43`.

- The [Dodge Canada preliminary specifications, page 2](https://www.fcapresskit.ca/2012/data/contents/Press-Releases/Dodge/Grand-Caravan/CN_2012_DG_GrCaravan_SP.pdf#page=2) give 1,725 mm for overall height. That value replaces the 1,750 mm estimate for the matching profile. On the finished shell the highest vertex is 1,725.2879 mm above the ground plane. The 0.2879 mm difference falls inside the 1.27 mm numerical check. This checks the rendering only. Equipment on the owner's van remains unconfirmed. Missing or conflicting evidence leaves the estimate in place.
- Open Verify on the Grand Caravan and toggle height or wheelbase. Use Display to switch the ruler to inches. No geometry, location, fitment or torque grades were promoted.
- Cycle shows four stroke midpoints and a degree slider. Copy link pauses on a whole crank degree between 0 and 719. The cam turns once per two crank revolutions. The visible lobe geometry drives the modeled valve lift. This single-cylinder teaching model omits real timing, overlap and firing order.
- The nine Node checks and four Chromium suites passed locally. The new `scripts/check-cycle-browser.cjs` covers links across five profiles, slider drag, keyboard control, playback, a simulated clipboard, phone layout and the two Dodge rulers. The explorer checks cover offline use and the fallback without WebGL. No physical engine test or sustained GPU benchmark was performed.

## Continuation after v41

Local branch `axle-span-evidence`, based on published `0423746`. Not pushed. Offline cache name is `llamasgarage-v42`.

The 1994 Cab Plus wheelbase is a structured claim on the KBB specifications table, read 2026-12-29. Every Cab Plus column lists Wheel Base 125 inches and overall length 202.7 inches. The claim value is the model parameter for the front and rear axle centerlines. Production geometry and location grades remain E. One span does not authenticate the axle, its housing, or its hardware.

| Item | Value |
|---|---|
| Recorded | 125 in |
| Model stations and mesh centerlines | 124.9956 in |
| Difference | −0.0044 in |
| Numerical tolerance | 0.05 in |
| Source grade | C |
| Verified dimensions | 0 |

The 0.05 in window covers millimetre rounding of the two stations. KBB states no tolerance, and this window is not a manufacturing tolerance. The mesh world-Z difference matches that rounded station formula within 0.0001 in. A binding value of 114 in moves the stations. Deleting the claim restores the profile wheelbase. A long-bed requirement, a conflict flag, the Jeep profile, and an unrelated torque do not raise a grade. A synthetic fixture in `scripts/check-verification.js` can raise one mesh owner's geometry grade and restores E when removed. It is not production data.

CarsDirect's 1994 B4000 specs page, on the selected SE 4x2 Long Bed trim, lists wheelbase 114 inches and length 197.5 inches. That body is excluded. Its Cab Plus column was not the selected trim during this read.

Reference 11 was re-read on the MazdaPartsNow rear axle diagram. It is the pinion-gear thrust washer. ZZM0-27-256 is noted 7.5 in ring gear. ZZM1-27-256 is noted 8.5 in ring gear. Ring-and-pinion rows on the same diagram are 7.5 and 8.8 in. No installed gear size follows from those notes.

The same measurement now covers the other four profiles. Each claim names the vehicle, the axle centerlines, the configuration token, and the unit as published. A span can place the axle stations. Setting `authenticates` on that claim still leaves rear-axle geometry and location at E. Verified dimensions stay 0. Selectable, mesh, and documented-identity counts are unchanged.

| Vehicle | Recorded | Model | Difference | Numerical tolerance | Source grade |
|---|---:|---:|---:|---:|---|
| 1994 Mazda B4000 | 125 in | 124.9956 in | −0.0044 in | 0.05 in | C |
| 2004 Jeep WJ | 105.9 in | 105.9144 in | +0.0144 in | 0.05 in | C |
| 2011 Kia Sorento | 106.3 in | 106.2832 in | −0.0168 in | 0.05 in | C |
| 2012 Chevrolet Equinox | 112.5 in | 112.4592 in | −0.0408 in | 0.05 in | C |
| 2012 Dodge Grand Caravan | 3078 mm | 3077.7225 mm | −0.2775 mm | 1.27 mm | A |

Read 2026-12-29. JeepSpecs exterior table, Wheelbase row: 105.9 in, length 181.7 in, overhangs 32.1 / 43.6 in. The shell's rear overhang stays 43.7 in so the length closes. KBB Sorento specs, Wheel Base row: 106.3 in on all four columns. KBB Equinox specs, Wheel Base row: 112.5 in on the LS, LT, and LTZ columns. The centered Equinox overhangs remain estimates. Dodge Canadian specifications, page 2, Wheelbase row: 3,078 mm (121.2 in). The claim uses 3,078 mm. The 121.2 in figure is the rounded companion and is not the model input.

The same Dodge page lists overall height 1,725 mm (67.9 in). The shell still uses 1.75 m. That 25 mm difference is recorded on the span source and is not applied.

Node checks passed: `check-axle.js`, `check-diagnostic-sources.js`, `check-engineering.js`, `check-fleet.js`, `check-guide.js`, `check-hub.js`, `check-rotating.js`, `check-verification.js`, `check-workshop.js`. Chromium 156.0.8078.4 through Playwright 1.64.0 passed `check-release.cjs`, `check-engineering-browser.cjs`, and `check-explorer-browser.cjs`. The verify panel shows each span, and the component count still equals the estimated-mesh count. Captures are in `%TEMP%\lg-span-capture\span-*.jpg`. Headless orbit counts from this run are throughput only. No sustained frame-rate benchmark was run.

The fallback directory's input handler no longer reads `state.wheelbase` after WebGL setup has set `state` to null.

Still blocked: Mazda axle tag, differential type, ratio, drum diameter, transmission, and confirmation of the two-piece shaft. Rear track 57.3 in is still not a measurement of this truck. KBB lists 6.6 in minimum ground clearance on the B4000 LE column. The shell still uses the recorded 6.7 in rocker. No installed-equipment grade follows from these spans.

Next task: decide the Grand Caravan shell height against the published 1,725 mm with the same claim gate, then render it. Do not assign Mazda axle hardware until an equipment record identifies the installed unit.

## Release 41

Use Simulator → Verification or the Verify tab in Parts explorer. Dashboard results open the corresponding diagnosis or circuit. Export evidence downloads the profile's public research register and component grades. The export excludes personal notes, observations and checklist data. The non-WebGL directory uses the same register. Automated parity checks compare its entire export to the rendered model’s export.

### Current coverage

| Vehicle | Selectable | Mesh owners | Documented identities | Hardware | Listed torque operations | Catalog numbers | Profile URLs | Diagnostic cases |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mazda B4000 | 220 | 204 | 52 | 29 | 3 | 6 | 13 | 9 |
| Jeep WJ | 192 | 178 | 45 | 8 | 2 | 7 | 12 | 7 |
| Kia Sorento | 167 | 153 | 35 | 7 | 5 | 2 | 13 | 7 |
| Chevrolet Equinox | 171 | 157 | 43 | 9 | 4 | 2 | 12 | 6 |
| Dodge Grand Caravan | 185 | 171 | 35 | 10 | 4 | 1 | 11 | 7 |

The 935 selectable entries include assemblies and 863 components that own a mesh. Of those components, 210 have documented identities within a source scope. Every geometry and location is still an estimate. More selectable parts do not establish greater source coverage. Hardware includes examples. The number of missing assemblies is a partial audit.

### Implementation and checks

- [x] Rebuilt the crank train at all 26 cylinder positions. Open cylinder bores, hollow pistons, wrist pins, rings, rods, caps, bearings, crankpins and counterweights can be inspected in the assembly tree. Engine dimensions, cylinder numbering and phasing are conceptual.
- [x] Added ten diagnostic branches and ten references. The linked source register covers Mazda instrument tests, WJ idle and heater faults, Sorento brake and interlock inputs, Equinox fan control and Caravan rear blower operation. Retained the Mazda figure-number conflict. Four Sorento connector entries are conditional references. Four Jeep oxygen sensor entries are scoped to the [2004 WJ 4.0 L catalog](https://starparts.chrysler.com/starlibrary/marketing/electrical.pdf#page=22).
- [x] Added a meter schematic, distinct open and high-resistance behavior, matching probe indicators and isolated continuity mode. The exercise uses an independent DC loop. No terminal in the meter is an instruction to probe a vehicle.
- [x] Ran all nine Node checks and three Chromium checks in scripts/check-*. Use node scripts/check-workshop.js --index after graph changes. Browser checks use Playwright. Set TARGET_URL for a separate published-site check with scripts/check-release.cjs.
- [ ] Continue the equipment and measurement tasks below. Obtain installed equipment evidence before applying any conditional record. Resolve actual harness routing, component-level clearances, full service dependencies, real device and extended performance validation.

### Release benchmark

Windows, i5-13400F and GTX 1660 SUPER 6 GB, driver 596.36. Chromium 156.0.8078.4 headless, ANGLE D3D11, 1920 × 1080 viewport, 1195 × 783 canvas. scripts/benchmark-orbit.cjs measured 100 camera updates after 12 warm-up frames. Headless throughput ranged from 278.9 to 281.9 frames/s. The 95th percentile interval was 5.0–5.7 ms. Heap estimates were coarse at 72.2 MB. This does not establish sustained display frame rate or VRAM use. The first local page took 2314 ms to reach controls and subsequent profiles took 771–802 ms. The assembled scenes used 330–462 draws and 345,048–410,988 triangles.

## Historical local build 40

Base ab63f4f with application revision 044532d. The original guide, project directory, owner histories and warnings remain available. This build was tested locally before release 41. Read this alongside [WORKSHOP.md](WORKSHOP.md), whose inventory and benchmarks describe the earlier v39 build.

Open a vehicle, choose Simulator → Parts explorer → Verify. Choose an evidence field, filter by grade or toggle the overlay. Search the research register for a conflict, source or component. For a mechanical study choose a scope such as Rear axle, Differential carrier or Front left disc brake and vary Explode. Display contains saved views, inspection undo/redo, visibility inversion, clipping and measurement units. Pin parts to inspect together. On Mazda, Differential shows an open carrier example. Inspect a documented bolt opens the coupling study and links to a separate bulletin sequence.

## Build 40 coverage matrix

| Profile | Selectable before → after | Mesh owners | Documented identities | Hardware | Listed torques | Catalog numbers | Sources | Cases |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mazda | 108 → 180 | 164 | 52 | 29 | 3 | 6 | 11 | 7 |
| Jeep | 111 → 143 | 129 | 45 | 8 | 2 | 3 | 10 | 5 |
| Kia | 108 → 134 | 120 | 35 | 7 | 5 | 2 | 11 | 5 |
| Equinox | 110 → 138 | 124 | 43 | 9 | 4 | 2 | 10 | 4 |
| Dodge | 119 → 145 | 131 | 35 | 10 | 4 | 1 | 9 | 5 |

The 740 selectable entries include assemblies and exclude vehicle roots. Of 668 mesh owners, 210 have identity evidence within a reference scope. Every mesh location and shape remains estimated. Hardware includes illustrative retainers. The dashboard counts distinct torque operations and source URLs per profile. No complete vehicle denominator or as-installed verification is asserted.

## Audit and implementation history

- [x] §§1–2, 12. Captured v39, checked the deployed entry page and local inventory, added a searchable register and five independent grades. The old source-linked leaf count could include adjacent procedures. The new identity count requires a component match.
- [x] §§3–6. Replaced the Mazda beam and coupling approximation with an 88-node axle and shaft study. Added castings, bearing races, differential internals, drums and suspension hardware. Added front disc studies on the other four profiles. Staged travel, selectable internals, attachment highlights, links, pins and view restoration are tested.
- [x] §§7–9. Added an independent simulated DC meter with eight states, including open paths, voltage losses and the protected state after a short. Added an open differential demonstration, a driveline diagnostic branch and persistent case results. Scan and meter demonstrations do not establish terminal assignments.
- [x] §§10–11, 13–14. Revised reflections, lighting, open wheel barrels and model clearances. Compared 15 camera presets per profile. Corrected underhood protrusions and added model-space tests. Bumped cache to v40. Preserved offline and non-WebGL paths.

## Research register

The live [source records](assets/workshop-sources.js) include section locators, scope, dates where known and links. [Workshop data](assets/workshop-data.js) maps each operation to its own profile. New references include Mazda rearGear and rearBrake, four frontBrake and rotor families, Kia and GM brakeCatalog entries and GM and Dodge brakePiston sources. The Mazda joint record was rechecked against 03-001/99 page 2. Its coupling operation does not establish a rear flange torque. Kia illustration 1657933533 identifies the lower guide bolt B. No upper torque was inferred.

## Outstanding work

- [ ] Mazda. Verify actual axle ID, differential type, ratio, drum size, transmission, two-piece shaft and center support. Resolve the rear axle catalog reference 11 conflict. Replace estimated locations, tooth forms and joint retention details with measured data. Obtain applicable service drawings before assigning further hardware values.
- [ ] Jeep. Verify installed caliper variant, transfer equipment and emissions package. Preserve the oil and exhaust safety stop. Obtain the correct idle, heater and window fault charts.
- [ ] Kia. Verify production date, brake equipment, engine and campaign status. Complete tracker, sleep current, brake input and interlock circuit evidence.
- [ ] Equinox. Verify RPO, transmission, range cable, assist relay and fan wiring. Confirm front guide and lower bushing application.
- [ ] Dodge. Verify brake option, powertrain and physical TIPM legend. Distinguish fuse cavity IDs from screenshot numbers.
- [ ] All vehicles. Replace remaining generic gearbox, suspension, cabin and engine representations. Add validated harnesses, terminal data, hydraulic and fluid routes, and individual tool, thread, reuse, sequence and removal records. Expand service mode beyond the scoped Mazda bulletin. Add full collision checks, documented manufacturing detail, additional constrained mechanisms and equipment-specific diagnostic branching. Ground navigation and parts in complete inventories before calculating coverage.
- [ ] Test physical mobile devices, sustained operation, GPU memory and on-demand subassembly streaming. Target actual 60 FPS navigation on the reference machine. A headless throughput test cannot establish sustained interactive display performance.

## Build 40 test record

Passed check-guide.js, check-hub.js, check-workshop.js, check-axle.js, check-fleet.js, check-verification.js, check-engineering.js, check-explorer-browser.cjs and check-engineering-browser.cjs. Run each with Node from scripts/ using the repository root as working directory. Browser checks require Playwright and Chromium. CAPTURE_DIR enables evidence collection. PWEXE can select a Chromium executable.

Windows, Core i5-13400F, GTX 1660 SUPER 6 GB, driver 596.36, Chromium 156.0.8078.4 headless via ANGLE D3D11. Automatic quality, 1920 × 1080 viewport and 1195 × 783 canvas. A separate 100-frame scripted camera orbit after 12 warm-up frames produced 279.9–281.5 rendered frames/s with 4.8–5.3 ms 95th percentile frame intervals. This measures uncapped headless throughput only. Browser heap reporting was coarse at 42.1 MB. Repeated slider tests held geometry, texture and program counts steady over two 12-frame samples.

| Profile | Local page to controls, ms | Orbit draw calls | Orbit triangles |
|---|---:|---:|---:|
| Mazda, first load | 2736 | 426 | 388260 |
| Jeep | 687 | 309 | 329194 |
| Kia | 725 | 297 | 329842 |
| Equinox | 667 | 306 | 327800 |
| Dodge | 734 | 321 | 341816 |
