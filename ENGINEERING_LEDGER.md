# LLamasGarage engineering ledger

## v72 Sorento shifter studio

[Model, original and updated screenshots, build and test results](docs/studio/README.md). The GLB is now anchored in selector space. The simulated brake gates lever motion. Factory geometry, stroke and timing remain unknown. Offline cache llamasgarage-v72.

## v71 review · 2027-01-02

The 2011 Sorento range selector now loads an original illustrative GLB over the existing component IDs. The study includes a molded housing, gate, lever, knob, pivot, bushings, return spring, shift-lock solenoid, cam, connector and mounting hardware. Explode, isolate, transparent housing, camera focus and a Park-lock demonstration are available in the parts explorer. Geometry, gate travel and fastener spacing remain unverified. No factory dimensions were added. Offline cache `llamasgarage-v71`.

## v70 review · 2027-01-02

The [2011 Sorento owner manual, p. 5-18](https://cdn.dealereprocess.com/cdn/servicemanuals/kia/2011-sorento.pdf#page=232) requires the brake pedal, plus ignition ON or a running engine, before the lever can move from Park or Neutral into Reverse. [NHTSA 13V-114](https://static.nhtsa.gov/odi/rcl/2013/RCAK-13V114-9657.PDF) states that a malfunctioning stop lamp switch may keep the shifter from leaving Park. The [SD927-1 stop-lamp sheet](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Diagrams/Electrical%20Diagrams/Diagrams%20By%20Number/Diagram%20Set%20SD927%20%28Stop%20Lamps%29/) draws that switch with PCM and ABS branches. The Kia interlock path now includes the brake switch as a functional node. SD452 still does not draw the switch. Connector cavities, wire colors and G4KE versus G4KD pin mapping stay unresolved. SC098 VIN applicability remains unknown. No override or bypass steps were added. Offline cache `llamasgarage-v70`.

## v69 review · 2027-01-02

The [2011 Sorento 2WD 2.4 L brake system specifications](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Specifications/Mechanical%20Specifications/Brakes%20and%20Traction%20Control/System%20Specifications/) list a 300 mm (11.81 in) ventilated front disc, 28 mm thick, and a 302 mm (11.89 in) solid rear disc, 11 mm thick. The [US brochure, p. 22](https://www.auto-brochures.com/makes/Kia/Sorento/Kia_US%20Sorento_2011-2.pdf#page=22) rounds those diameters to 11.8 in and 11.9 in. The front mesh keeps the catalog example at 300 × 28 mm. Hat height, bore and PCD remain catalog-only. Rear corners now have selectable solid-rotor nodes sized to the archive diameter and thickness. Hat and parking-drum geometry stay estimated.

The [front rotor archive page](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Specifications/Mechanical%20Specifications/Brakes%20and%20Traction%20Control/Brake%20Rotor%2FDisc/Front/) lists a 26.4 mm service limit. An [XM inspection page](https://xm.ksmanual.com/front_disc_brake_inspection-921.html) lists 26 mm. That front wear limit stays unresolved. The [rear rotor archive page](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Specifications/Mechanical%20Specifications/Brakes%20and%20Traction%20Control/Brake%20Rotor%2FDisc/Rear/) lists 9.4 mm. A 320 mm front diameter appeared only on a secondary table and was not on the opened archive pages. A 325 mm / 16-inch-wheel table is a different equipment row. Installed equipment remains unconfirmed. Offline cache `llamasgarage-v69`.

## v59 review · 2026-12-31

[Earlier key-on check](docs/v59/map-before.png) · [Monitor status](docs/v59/map-status.png) · [Signal comparison](docs/v59/map-response.png) · [Open the Sorento monitor check](index.html#vehicle=kia-sorento-2011&section=simulator&part=map&mode=diagnose&case=case-8)

The 2011 Sorento 2WD 2.4 L archive now provides [P0106 detection logic](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/P%20Code%20Charts/P0106/General%20Information/) and [monitor status](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/P%20Code%20Charts/P0106/Monitor%20DTC%20Status/). The controller compares measured pressure with a calculated value under specific running conditions. Neither page supplies a key-on comparison limit for case 3. Its answers remain open. Either observation can lead to the new, unanswered monitor question.

Case 8 distinguishes a completed history-only report from a present fault. Choose Unknown if readiness is incomplete. Only the present branch offers case 9, which requires an existing [professional comparison of pressure and throttle response](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/P%20Code%20Charts/P0106/Component%20Inspection/). The link does not establish that preliminary checks passed. [Repair verification](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/P%20Code%20Charts/P0106/Verification%20of%20Vehicle%20Repair/) requires a separate readiness and fault review.

Case 4 separates [steering angle disagreement](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/C%20Code%20Charts/C1260/General%20Information/), [yaw sensor communication loss](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/C%20Code%20Charts/C1282/General%20Information/) and [yaw or lateral acceleration signal disagreement](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/C%20Code%20Charts/C1283/General%20Information/). Loss of a code after supply checks alone remains unresolved. Case 10 covers the separate post-repair checks for [C1260](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/C%20Code%20Charts/C1260/Verification%20of%20Vehicle%20Repair/), [C1282](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/C%20Code%20Charts/C1282/Verification%20of%20Vehicle%20Repair/) and [C1283](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/C%20Code%20Charts/C1283/Verification%20of%20Vehicle%20Repair/). Confirm the hardware, service clearance and exact test conditions independently.

The ten source sections bring the fleet to 43 cases with 47 conditional answers, 37 missing references and 2 disputed answers. No installed specification or diagnostic result was verified. Previous case identifiers and questions remain unchanged.

## v58 review · 2026-12-31

[Spring assembly before](docs/v58/spring-before.jpg) · [Separate pivot bolts and eye bushings](docs/v58/spring-after.jpg) · [Explore the left suspension](index.html#vehicle=mazda-b4000-1994&section=simulator&part=rear-left-leaf&mode=parts&isolate=rear-left-links&spread=45)

The [1994 B4000 brake catalog](https://www.mazdapartsnow.com/parts-list/1994-mazda-b4000/brakes/rear-brakes) lists bearing and seal at 4 and 5. Their numbers match [rear axle](https://www.mazdapartsnow.com/parts-list/1994-mazda-b4000/driveline-axles/rear-axle) callouts 5 and 6. Both views now point to the corresponding parts on both sides. The 10 in drum and 9 in wheel cylinder belong to different candidate configurations. Confirm actual brake hardware before selecting parts.

The [rear suspension catalog](https://www.mazdapartsnow.com/parts-list/1994-mazda-b4000/suspension/rear-suspension-components) adds six candidates for the leaf, front and rear bushings, shackle, plate and 2WD Cab Plus shock. Its combined diagram list repeats callout numbers. Callout 13 cannot assign a bolt to a specific pivot. Four bushings and six bolts are individually selectable. Keep spring support, unloading sequence, torque and reuse unresolved pending matching service information.

Mazda now has 230 selectable nodes, 214 mesh components, 35 hardware records and 30 distinct catalog numbers. The six profiles contain 93 modeled hardware records. No additional installed part number, torque, location or dimension qualified for verification.

The [2011 Sorento 2WD 2.4 L archive](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Shift%20Interlock/Diagrams/Electrical%20Diagrams/) was accessible for this review. SD452-1 separates shift control, Park indication and key lock. SD452-2 places F06 cavities 10 and 11 together. The fitted connector face, key option and controller variant remain unconfirmed. All four terminal references remain conditional. The 3.5 L P0106 test remains excluded.

All nine Node suites passed again, including three axle detail levels and catalog parity between the 3D and offline views. Equipment and release browser checks passed. A local v53 to v58 upgrade retained a synthetic equipment note and reopened the Mazda shock listing and Ford wheel reference offline at 390 px. The Ford directory artwork and search also worked offline.

## v57 review · 2026-12-31

[Garage before](docs/v57/garage-before.png) · [Garage after](docs/v57/garage-after.png) · [2005 Ford F-150](index.html#vehicle=ford-f150-2005)

The supplied configuration is a Regular Cab, 4.6L V8, RWD. The [US guide, pp. 177 and 293–294](https://www.fordservicecontent.com/Ford_Content/catalog/owner_guides/05f12og4e.pdf#page=293) distinguishes the 126 in and 144.5 in wheelbases. This 6.5 ft Styleside study measures 126.0096 in between rendered axle centers. The [sales catalog, mechanical options, tires and dimensions](https://www.auto-brochures.com/makes/Ford/F-150/Ford_US%20F-150_2005.pdf#page=17) supplies a possible automatic, tire and bed. Its rounded overhangs sum with the wheelbase to 0.1 in above the published length. The rear drawing allowance is reduced by that amount. Confirm the actual market, build, equipment, bed and wheels.

The explorer includes 193 selectable nodes, 46 assemblies, eight pistons on two banks and 24 wheel nuts. The dashboard counts 181 components with meshes, 32 documented identities and 181 estimated geometries. Six lugs per wheel illustrate one of the [two patterns in the guide, pp. 159–161](https://www.fordservicecontent.com/Ford_Content/catalog/owner_guides/05f12og4e.pdf#page=159). The single wheel torque entry is conditional on matching hardware. No wheel pattern, procedure or service value is verified for the installed truck.

The 17 functional paths have no assigned fuse or terminal. The [charging message](https://www.fordservicecontent.com/Ford_Content/catalog/owner_guides/05f12og4e.pdf#page=78) and [SecuriLock indicator](https://www.fordservicecontent.com/Ford_Content/catalog/owner_guides/05f12og4e.pdf#page=95) cases apply only with the stated equipment. Fleet total is 40 cases with 40 conditional answers, 38 missing and 2 disputed.

Nine Node suites and five Chromium suites passed, including six profiles, fifteen camera presets per profile, ray selection, grades, saved data isolation, reassembly and fallback. Chromium 156 on SwiftShader at 835 × 693 took 2,027 ms to open the Ford explorer and 5,556 ms for 12 slider frames. Two runs retained 400 geometries, 6 textures and 17 programs. These software rendering times do not measure a hardware GPU.

## v56 review · 2026-12-31

[Previous no-crank result](docs/v56/start-before.png) · [Starter check](docs/v56/start-after.png)

Mazda case 5 keeps its question and separates the [starter chart’s relay states](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/starting_and_charging/starting_system/starter_motor/component_information/testing_and_inspection/symptom_related_diagnostic_procedures/) from engine management. [Figure 25](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/starting_and_charging/starting_system/starter_motor/component_information/testing_and_inspection/symptom_related_diagnostic_procedures/page_5298/) is a typical interlock drawing. It cannot select a transmission. Only No offers the new case 11. Only a normal-speed crank with the [symptom chart’s entry conditions](https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Powertrain%20Management/Computers%20and%20Control%20Systems/Testing%20and%20Inspection/Symptom%20Related%20Diagnostic%20Procedures/Symptom%20Charts/) leads to the self-test reference. A prior stall belongs on another path.

The [relay panel location](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/starting_and_charging/power_and_ground_distribution/relay_box/component_information/locations/) and [engine bay drawing](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/starting_and_charging/power_and_ground_distribution/fuse/component_information/locations/) support moving the distribution box illustration to the left. Its coordinates remain estimated. The PCM power diode report lacks an applicable power schematic and installed box identification. No cavity, relay or bypass procedure is assigned. The 38 cases contain 36 conditionally supported answers, 38 missing and 2 disputed.

## v55 review · 2026-12-30

[Previous turn-signal result](docs/v55/lamp-before.png) · [One lamp](docs/v55/lamp-after.png) · [Multiple lamps](docs/v55/flasher-after.png)

In **1994 Mazda B4000 → Diagnose → Passenger turn signal**, a single-lamp report opens the [right front lamp and bulb table, page 21](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/lighting_and_horns/hazard_warning_lamps/component_information/diagrams/diagram_information_and_instructions/page_6597/). The archive lists 3157 at the front park/turn position and 3156 at the rear turn position for the 2WD 4.0 OHV. The truck's actual bulb, connector and any replacement pigtail need separate confirmation. The reported colors remain a field observation.

For multiple lamps, [page 20](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/lighting_and_horns/hazard_warning_lamps/component_information/diagrams/diagram_information_and_instructions/page_6596/) and page 21 show separate flashers and a combined switch. The two diagrams support comparing affected corners in turn and hazard modes. Neither sheet establishes a failed component, a terminal test or the installed wiring. The case ID and original question are unchanged.

Across 37 cases, 34 answers have conditional support, 38 lack matching evidence and 2 have conflicting sources. No answer gained verified status.

## v54 review · 2026-12-30

[Previous pointer result](docs/v54/pointer-before.png) · [New cluster follow-up](docs/v54/cluster-after.png)

For the 1994 Mazda B4000 2WD 4.0 OHV, open **Diagnose → Fuel pointer response**. Only **No** links to **Stationary fuel pointer · cluster checks**. Use **Unknown** for an incomplete observation. The additional case comes last so existing links and saved notes keep their original meaning.

The archived fuel gauge chart, [Fig. 12, sheet 1](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/instrument_panel_gauges_and_warning_indicators/fuel_gauge/component_information/testing_and_inspection/), sends a moving pointer to step 7. With no movement, step 2 asks about the other gauges and lamps. Normal operation leads to step 5. Otherwise step 3 distinguishes the two paths to steps 4 and 5. [Sheet 2](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/instrument_panel_gauges_and_warning_indicators/fuel_gauge/component_information/testing_and_inspection/page_6191/) separates the supply check from the cluster feed and subsequent ground check. The installed cluster and connector layout remain unconfirmed.

These pages support only the fuel indication path. The general cluster case still lacks a matching diagram, and the temperature chart conflict remains open. The diagnostic inventory now covers 37 cases and 74 answers. Of those answers, 32 have conditional support, 40 lack matching evidence and 2 have conflicting sources.

## v53 review · 2026-12-30

[Before](docs/v53/conflicts-before.png) · [Axle comparison](docs/v53/conflicts-after.png) · [Gauge comparison](docs/v53/gauge-review.png)

In the Mazda profile, open **Verify → Conflicts**. Search with a hyphenated part number, its compact form or the manual identifier. The conflict panel links each entry to its sources and states what would settle it. The evidence export includes the same two reviews in `conflictIndex`. The text directory and interactive model share the catalog cards. Existing counts stay at 22 distinct rear axle candidates and zero verified part numbers. Disputed listings have no assigned mesh or installation status.

### B4000 temperature and oil pressure gauge chart

[Workshop Manuals, 1994 B4000 2WD 4.0 OHV, page 2 of 5](https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/engine_cooling_and_exhaust/cooling_system/temperature_gauge/component_information/technical_service_bulletins/page_2405/) reproduces the mismatch in the [temperature gauge archive](https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Instrument%20Panel%2C%20Gauges%20and%20Warning%20Indicators/Temperature%20Gauge/Testing%20and%20Inspection/). Its introduction refers to Fig. 30 while the first sheet is labeled Fig. 20. A repeated copy cannot establish which numbering the applicable manual used. The [Faxon listing](https://www.faxonautoliterature.com/1994-Mazda-Truck-Body-Electrical-Troubleshooting-Manual-Original-B2300-B3000-B4000) gives 999995094F94 as a locator for a 1994 body electrical manual covering instruments. Only the listing was reviewed. Both diagnostic answers remain disputed pending a matching page, edition and heading.

### Rear axle callout 11

[MazdaPartsNow](https://www.mazdapartsnow.com/parts-list/1994-mazda-b4000/driveline-axles/rear-axle) and [Mazda Wholesale Direct](https://www.mazdawholesaledirect.com/v/1994/mazda/b4000/universals-and-rear-axle--rear-axle) both describe ZZM0-27-256 and ZZM1-27-256 as thrust washers in their notes. The second catalog also groups gear ZZM1-27-255 under 11. The 8.5 in notes remain distinct from the 8.8 in gear sets elsewhere in the catalogs. A shared callout cannot prove interchangeability or installed equipment. Confirm the axle tag and differential type against a build-specific parts record.

The comparison records are secondary references. They cannot qualify service values or diagnostic answers. No pages or catalog artwork were copied. The offline cache is `llamasgarage-v53`.

In a local Node 26.15.1 check, 500 Mazda conflict searches after 50 warm-ups took 0.017 ms at the median and 0.035 ms at the 95th percentile. Five queries covered two part numbers, the 8.5 note, the manual listing and the figure mismatch. These timings cover the in-memory filter only. A fresh Chromium profile upgraded from the local v51 baseline, retained a synthetic equipment note and reopened the saved link and comparisons offline without WebGL.

## v52 review · 2026-12-29

The previous public revision was `a3de737`. The offline cache is `llamasgarage-v52`.

[Coupling before](docs/v52/mazda-before.png) · [Coupling after](docs/v52/mazda-after.png) · [Open the part](https://llamastwitchin.github.io/LLamasGarage/#vehicle=mazda-b4000-1994&section=simulator&part=joint-bolt-1&mode=parts)

### What the model checks

- Across five vehicles all 63 hardware records have a path to the vehicle and at least one modeled attachment. Previously the text-only directory missed attachments for 18 of them because the 3D viewer added them at runtime. Verify exports and the text view now use the same graph. Parent and mate links do not define a service sequence.
- The Mazda coupling study opens its two straps over split seats. Each of four bolts has two aligned openings. Axis and surrounding ray checks cover both pads in three detail modes. The cross stays with the rear fork while it clears the seats. A 41-position check covers their relative motion. Spring clamp IDs now follow inboard and outboard locations on both sides. The model still requires a confirmed shaft layout, axle ID and brake package. No bolt pattern, thread pitch, reuse rule or clearance has been verified on a vehicle.
- Suspension views include the applicable brake assemblies and drive components from related model branches. The text evidence and grade of those components remain independent. Transmission, interior and outer panels still use illustrative geometry.
- Replacing separate thread rings with a continuous illustrative helix and revising the seats changed the combined high-detail mesh count from 1,806,222 to 1,782,718 triangles across five separately loaded models. Mesh objects remained at 1,831. These counts measure geometry cost only. They do not predict frame rate on a specific GPU.

### Diagnostic answers

Open **Verify** and choose an evidence count to show matching cases. Related checks open unanswered. Equipment observations remain local and cannot qualify a specification. Pins, normal inspection and the text-only view share a single scope check for service values.

| Profile | Conditional | Chart needed | Source conflict |
| --- | ---: | ---: | ---: |
| Mazda | 4 | 12 | 2 |
| Jeep | 7 | 7 | 0 |
| Kia | 5 | 9 | 0 |
| Chevrolet | 6 | 6 | 0 |
| Dodge | 8 | 6 | 0 |
| Total | 30 | 40 | 2 |

The same 36 cases previously had 21 conditional answers, 49 missing charts and two conflicts. All 72 answers remain unconfirmed. Matching a source to an answer does not establish a fault. Keep the Mazda temperature chart conflict open and check the exact Sorento engine and module before extending P0106 beyond a code definition.

On 2026-12-30 the Sorento XM 2.4 L index was checked again. The index names the codes. It does not document the key-on comparison or the follow-up tests. The available [3.5 L V6 inspection](https://charm.li/Kia/2011/Sorento%204WD%20V6-3.5L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/P%20Code%20Charts/P0106/Component%20Inspection/) was excluded for engine mismatch. Both views now show the index limits before the question. Code indexes are ineligible as answer evidence.

### References reviewed

- [Service archive · B4000 fuel pressure retention](https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Powertrain%20Management/Fuel%20Delivery%20and%20Air%20Induction/Fuel%20Pump/Fuel%20Pressure/Testing%20and%20Inspection/Fuel%20Pressure%20Hold%20Inspection/) — Fuel Pressure Hold Inspection · steps 5–6
- [Service archive · B4000 fuel line pressure](https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Maintenance/Tune-up%20and%20Engine%20Performance%20Checks/Fuel%20Pressure/Testing%20and%20Inspection/Fuel%20Line%20Pressure%20Inspection/) — Fuel Line Pressure Inspection · step 4
- [Service archive · Sorento battery](https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Starting%20and%20Charging/Battery/Specifications/) — Battery specifications · Parasitic Draw, limit and timing
- [HyunData · Sorento XM diagnostic code index](https://hyundata.net/kia/XM12/2011/80/DTC) — 2011 G 2.4 DOHC · P0106, C1260, C1282, C1283 and C1513
- [Service archive · Equinox brake assist](https://charm.li/Chevrolet/2012/Equinox%20FWD%20L4-2.4L/Repair%20and%20Diagnosis/Brakes%20and%20Traction%20Control/Power%20Brake%20Assist/Testing%20and%20Inspection/Symptom%20Related%20Diagnostic%20Procedures/) — Brake Booster Pump Motor Malfunction · Circuit/System Verification 1–2 and Testing
- [Service archive · Grand Caravan charging](https://charm.li/Dodge%20and%20Ram/2012/Grand%20Caravan%20V6-3.6L/Repair%20and%20Diagnosis/Powertrain%20Management/Computers%20and%20Control%20Systems/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/Checking%20The%20Charging%20System%20Operation/) — Checking the Charging System Operation · sections 1–4
- [Jeep bulletin 18-032-03](https://charm.li/Jeep/2004/Grand%20Cherokee%204WD%20L6-4.0L%20VIN%20S/Repair%20and%20Diagnosis/Technical%20Service%20Bulletins/Customer%20Interest/Engine%20Controls%20-%20MIL%20ON%2FErroneous%20O2%20Sensor%20DTC%27s/) — domestic ERH build restrictions and heater codes
- [Kia PS252](https://static.nhtsa.gov/odi/tsbs/2013/MC-10090438-5448.pdf#page=1) — older adapter exclusion after SC098

Full locators, restrictions and outstanding configuration checks are in [the workshop sources](assets/workshop-sources.js). The service archive is a secondary host. Verify against the applicable manufacturer procedure before service.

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
