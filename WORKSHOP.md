# LLamasGarage parts explorer

See the [current engineering ledger](ENGINEERING_LEDGER.md) for the v41 dashboard, mechanical studies, tests and outstanding work. The following review records the v39 baseline.

Review build against Pages revision `542ba91`. The assembly explorer is an instructional model. A reference on a part describes a particular service claim. It does not authenticate the mesh position, fastening pattern, access clearance, installed options or condition of the actual vehicle.

## Start with a fastener

Open the simulator and choose Parts explorer. Drag the model to orbit and use the wheel or pinch to zoom. Choose **Inspect a documented bolt** at the foot of the tree, or **Bolt** on mobile. Its parent stays in view while the hardware separates. Click the fastener, read what it retains, check the application and prerequisites, then open the linked section. Use the full procedure and correct support equipment. Slider order has no service meaning.

**Focus** fits a part. **Isolate** hides the rest. **Explode group** works on the current assembly or a leaf's parent. Use **Group travel** to vary that group's movement. Levels limit how many generations separate. Pick **Reset** for the assembled vehicle. **Display** contains the cut plane, depth, transparency, ghosts, trails, labels, fasteners and graphics controls. Measure compares approximate mesh centers. Never use it for fitment, clearances or tool sizing.

**Electrical** shows functional relationships. Pick a circuit, then a referenced fuse or relay where available. Select a node for related paths. Orange indicates supply or control and blue indicates return. Open supply and open return are simulated interruptions. Arrows do not define a series circuit. Do not use path geometry to locate terminals or back-probe wiring. **Diagnostics** offers evidence checks and verification prompts. **Flow** shows coolant, intake, fuel, representative exhaust and torque paths. **Cycle** isolates one slider-crank demonstration with half-speed cam motion. Its valve timing and speeds are conceptual.

## Inventory and coverage

The baseline audit found five runtime profiles in 52 tracked entries. It covered the viewer, hub, navigation, generated case and diagram sections, manufacturer communications, training lab, published references, PDF assets, schema, validation scripts and cache. The exterior viewer already had vehicle-specific body proportions. Its shared engine, teaching anchors, limited separation and frame-only representation for several undersides were inadequate for part selection. Its guide pins and synthetic training readings remain available in the original viewer. The original TIPM PDF produced a recoverable cross-reference warning in Poppler. The file remains unchanged.

| Vehicle | Baseline guide components | Source-linked leaves | Selectable nodes | Assemblies | Fasteners | Electrical paths | Fuses + relays | Guides, original + new | Specifications | Technical URLs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mazda B4000 | 5 | 14 | 108 | 33 | 5 | 19 | 0 | 4 + 6 | 3 | 9 |
| Jeep Grand Cherokee | 5 | 11 | 111 | 36 | 4 | 19 | 0 | 2 + 5 | 3 | 8 |
| Kia Sorento | 8 | 10 | 108 | 34 | 3 | 20 | 14 + 4 | 7 + 5 | 5 | 8 |
| Chevrolet Equinox | 6 | 12 | 110 | 37 | 5 | 19 | 0 | 3 + 4 | 3 | 6 |
| Dodge Grand Caravan | 14 | 10 | 119 | 35 | 6 | 19 | 59 + 0 | 15 + 5 | 3 | 7 |

Baseline guide entries and explorer parts overlap. Do not add those two columns. Source-linked leaves have an A, B or C link beyond general layout, lift or engine-cycle material. They include repeated hardware and related procedural context. Selectable nodes exclude the vehicle root and include parent groups selectable via the tree. Assemblies count parents outside the electrical subtree and include body, cabin and mechanical groups. Hardware includes plugs and nuts. Each individual specification is counted once per profile. The Jeep includes one conditional torque and two catalog numbers. None establish fitment for a specific VIN. Technical URLs count distinct profile-specific links without page fragments. The two shared safety and cycle links are excluded. Two inherited Kia links are listed for context with availability unconfirmed. A source can cover several claims.

The original fuse tables remain authoritative for what was transcribed. The explorer links 17 distinct Dodge rows and 14 Kia rows including relays to functional paths. A row can support more than one path. Check installed options and actual labels. For example, the Dodge J12 reference has no screenshot position. None of the other three vehicles inherit these rows. No end-to-end harness, exact wire color, pinout, location of a ground stud, or measured current is claimed by these diagrams.

## Configuration checks and unresolved items

| Model | Implemented layout and reference starting point | Still unresolved |
|---|---|---|
| 1994 B4000 | Cab Plus longitudinal V6, RWD, separate frame, beam study, rear leaf springs, two-piece shaft study. Inspect coupling hardware against the Cab Plus bulletin. Gauge, sender, start, diode and turn-signal checks are separate. | Confirm center bearing and shaft design, gearbox type, sender curves and exact cluster diagram. The gauge input has no engine coolant sensor torque assigned. |
| 2004 Grand Cherokee | WJ inline six, solid-axle studies, one-piece ignition rail and four screws. The split exhaust and four sensor positions follow the reported package and catalog. See the P0505 and P0161 branches. | Confirm emissions label, drive option, build date, campaign eligibility, exact workshop edition, fastener revision and PCM circuits. Keep parked for the reported oil leak and hot exhaust. |
| 2011 Sorento | Transverse four, front drive, transaxle, mount and sleeve, cable and interlock. The through-bolt, subframe bolts and oil service have separate records. | Check the bracket callout, production options, switch and recall status. The instrument codes and tracker history do not establish causation. No bypass procedure is supplied. |
| 2012 Equinox | Transverse four, reported 6T45, half shafts, selector cable, coil fasteners and fan control. | Confirm RPO, transaxle tag, cable end and relay identity. Owner repair history does not establish interchange. |
| 2012 Grand Caravan | Reference 3.6 V6 and 62TE, two banks, transverse drive, rear beam, throttle screws, TIPM and retained electrical lab. | Verify equipment against the vehicle, engine label and actual TIPM cover. Quiz and lab measurements are synthetic. |

Body envelopes retain the profile dimensions and tire definitions. Axle offsets, track and overhang are inherited estimates where no drawing was available. Checks compare wheel centers with the stored wheelbase and tire radius. Powertrain orientation, axle type, body style, cylinder count and selected service assemblies were compared with the profile references. The sources provide no complete coordinate set. Mounts, interior equipment, exhaust runs, internals, springs and control locations remain approximate. Close-up study models omit many brackets, hoses, seals, clips, bearings, fasteners and internal gearbox parts. Repeated decorative geometry stays batched. Neither surface intersections nor contact under travel have been validated against a scan.

## Evidence and safety

Open **Sources** for the selected evidence and profile bibliography. The ledger is in [workshop-sources.js](assets/workshop-sources.js). A means an applicable manufacturer or government document within its stated scope. B means a workshop archive, catalog or corroborated technical reference with the limits shown. C means secondary context or a carried-forward reference. D covers owner observations. E covers geometry and simulations. Unknown means no usable evidence. Publication dates remain unknown where the edition could not be established. Links require connectivity. No restricted CAD or new manual scans are bundled.

Use the matching factory procedure, including warnings, exact tooling, replacement hardware, sequence, lubricants and calibration steps. Stop if application or support requirements are unclear. A displayed value applies only to the named operation. No guide establishes a failed component by itself.

## Implementation and validation

The original 3D viewer pauses while the explorer is open. The new scene is created on demand for the current vehicle only. It reuses the existing Three.js and OrbitControls scripts. Part-local batches, standard and clearcoat materials, procedural environment lights, adaptive pixel ratio, static-frame suspension and resource cleanup limit GPU work. Quality changes resolution immediately. Tessellation uses the saved quality on the next scene build. The original guide and a text directory remain available without WebGL. Cache v39 includes all seven workshop assets.

Run from the repository root.

```sh
node scripts/check-guide.js
node scripts/check-hub.js
node scripts/check-workshop.js
node scripts/check-explorer-browser.cjs
```

The browser check needs Playwright and Chromium in the test environment only. Set PWEXE for an existing Chromium executable and CAPTURE_DIR for screenshots and metrics. Its ephemeral server binds to loopback. It exercises each documented example with a canvas click, service links, views, diagnostics, electrical faults, flow, motion, scoped references, mobile layout, notes, cross-profile search, deep links, offline loading and fallback. The data check validates ownership, finite geometry, scope isolation, reassembly, wheel centers, links, index consistency and profile-specific layouts.

## Measured performance

Chromium 156.0.8078.4, Windows headless Playwright, ANGLE Vulkan SwiftShader software rendering. The viewport was 1440 × 990 at device pixel ratio 1 with an 835 × 693 canvas. Reduced motion suppressed camera tweens. Tests used the default automatic setting except the Kia quality control check at Medium. The first time covers clicking the launch button through two scheduled frames, including browser automation. The stress sample alternates the explosion slider between 55% and 68% for twelve animation frames and waits for GL completion. The rate describes that workload on this test host. It does not predict normal orbit speed or GTX 1660 SUPER performance.

| Profile | Open ms | 12 updates ms | Updates/s | Draw calls | Triangles | Geometries / textures / programs |
|---|---:|---:|---:|---:|---:|---:|
| kia | 1576 | 3897 | 3.08 | 274 | 283146 | 290 / 4 / 21 |
| mazda | 1570 | 4265 | 2.81 | 268 | 271510 | 284 / 6 / 16 |
| jeep | 1457 | 4060 | 2.96 | 280 | 279650 | 296 / 4 / 16 |
| chevy | 1386 | 3763 | 3.19 | 281 | 280560 | 297 / 3 / 13 |
| dodge | 1438 | 3952 | 3.04 | 298 | 295120 | 314 / 3 / 13 |

The renderer's three resource counts stayed constant between successive 12-frame samples on all five profiles. This short check does not measure every allocation. Software rendering was slow during continuous separation. On real hardware, retest at 1920 × 1080 with the intended driver, compare automatic and low quality, and profile material and geometry work during the drag.

## Further work

Complete mechanical internals, validated wiring sheets, fastener-by-fastener coverage, full manufacturer fault charts, exact removal dependencies and measured timing require additional applicable evidence. The current cycle and path animations do not simulate fluid dynamics, mechanical loads, belt tracking, suspension kinematics, hydraulic pressure or controller logic. No hardware benchmark, real-vehicle validation, physical device compatibility guarantee or long-session memory guarantee follows from a headless browser run.
