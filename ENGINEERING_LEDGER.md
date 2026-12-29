# LLamasGarage engineering ledger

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
