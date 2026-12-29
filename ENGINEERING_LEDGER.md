# LLamasGarage engineering ledger

## Local build 40

Base ab63f4f with application revision 044532d. The original guide, project directory, owner histories and warnings remain available. No publication. Read this alongside [WORKSHOP.md](WORKSHOP.md), whose inventory and benchmarks describe the earlier v39 build.

Open a vehicle, choose Simulator → Parts explorer → Verify. Choose an evidence field, filter by grade or toggle the overlay. Search the research register for a conflict, source or component. For a mechanical study choose a scope such as Rear axle, Differential carrier or Front left disc brake and vary Explode. Display contains saved views, inspection undo/redo, visibility inversion, clipping and measurement units. Pin parts to inspect together. On Mazda, Differential shows an open carrier example. Inspect a documented bolt opens the coupling study and links to a separate bulletin sequence.

## Coverage matrix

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

## Test record

Passed check-guide.js, check-hub.js, check-workshop.js, check-axle.js, check-fleet.js, check-verification.js, check-engineering.js, check-explorer-browser.cjs and check-engineering-browser.cjs. Run each with Node from scripts/ using the repository root as working directory. Browser checks require Playwright and Chromium. CAPTURE_DIR enables evidence collection. PWEXE can select a Chromium executable.

Windows, Core i5-13400F, GTX 1660 SUPER 6 GB, driver 596.36, Chromium 156.0.8078.4 headless via ANGLE D3D11. Automatic quality, 1920 × 1080 viewport and 1195 × 783 canvas. A separate 100-frame scripted camera orbit after 12 warm-up frames produced 279.9–281.5 rendered frames/s with 4.8–5.3 ms 95th percentile frame intervals. This measures uncapped headless throughput only. Browser heap reporting was coarse at 42.1 MB. Repeated slider tests held geometry, texture and program counts steady over two 12-frame samples.

| Profile | Local page to controls, ms | Orbit draw calls | Orbit triangles |
|---|---:|---:|---:|
| Mazda, first load | 2736 | 426 | 388260 |
| Jeep | 687 | 309 | 329194 |
| Kia | 725 | 297 | 329842 |
| Equinox | 667 | 306 | 327800 |
| Dodge | 734 | 321 | 341816 |
