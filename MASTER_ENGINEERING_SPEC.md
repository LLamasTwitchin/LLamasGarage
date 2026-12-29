# LLamasGarage master engineering specification

[Verification dashboard](#12-implement-a-research-and-accuracy-dashboard) · [Evidence standards](#2-build-an-authoritative-technical-database) · [Validation](#13-development-and-validation-strategy) · [Execution rules](#14-non-negotiable-execution-rules) · [Acceptance](#final-acceptance-standard)

Act as a principal automotive engineer, mechanical CAD designer, OEM service documentation researcher, automotive electrical engineer, diagnostic specialist, Three.js graphics engineer, simulation developer and senior software architect.

## Project

- <https://github.com/LLamasTwitchin/LLamasGarage>
- <https://llamastwitchin.github.io/LLamasGarage/>

## Mission

Transform LLamasGarage into the most mechanically accurate, visually realistic and technically comprehensive interactive automotive reference platform achievable.

Treat this as a long-term engineering project.

The ultimate standard is a combination of an OEM electronic parts catalog, factory workshop manual, professional diagnostic environment, interactive mechanical simulator and vehicle-specific digital twin.

You have permission to substantially improve the architecture, rendering engine, geometry, databases and interface.

Preserve all existing useful functionality, owner histories, diagnostic records, navigation and personal project directories.

## 1. Establish the existing baseline

Inspect the entire repository, deployed website, source files, documentation, embedded datasets, photographs, reference materials, models and validation scripts.

Begin with the latest repository revision.

Pay particular attention to:

- `assets/assembly-model.js`
- `assets/vehicle-bodies.js`
- `assets/vehicle-webgl.js`
- `assets/workshop-data.js`
- `assets/workshop-sources.js`
- `assets/workshop-view.js`
- `assets/workshop.js`
- `assets/workshop-index.js`
- `assets/workshop.css`
- `assets/added-vehicles.js`
- `assets/system-diagrams.js`
- `assets/training-lab.js`
- `index.html`
- `WORKSHOP.md`
- `VEHICLE_PROFILE_SCHEMA.md`
- `sw.js`

Discover all inventoried vehicles automatically.

Current inventory includes:

- 1994 Mazda B4000 Cab Plus 4.0L V6 RWD
- 2004 Jeep Grand Cherokee WJ 4.0L I6
- 2011 Kia Sorento XM 2.4L FWD
- 2012 Chevrolet Equinox 2.4L 2WD
- 2012 Dodge Grand Caravan

Preserve configuration uncertainties until verified.

Identify every generic placeholder, incorrect proportion, missing assembly, unsupported specification, inaccurate location, mechanical impossibility, disconnected component, incomplete diagnostic branch and rendering limitation.

Create a persistent engineering audit and progress checklist.

Immediately proceed into implementation after the audit.

## 2. Build an authoritative technical database

Conduct extensive vehicle-specific research using publicly accessible and appropriately licensed information.

Prioritize:

- OEM factory service manuals
- OEM electronic parts catalogs
- Manufacturer engineering drawings
- Factory wiring diagrams
- Body repair dimensional drawings
- Technical service bulletins
- Manufacturer training publications
- NHTSA recalls and communications
- Professional repair documentation
- Component manufacturer specifications
- Verified teardown photographs and demonstrations

Research each vehicle independently.

Collect applicable dimensions, exploded diagrams, component locations, mounting arrangements, part numbers, supersessions, torque specifications, material properties, capacities, electrical characteristics, connector information, maintenance intervals and diagnostic procedures.

For every technical claim retain:

- Source title and URL
- Publication date and revision
- Page, section or diagram number
- Applicable model years
- Engine and drivetrain
- Equipment and production restrictions
- Date accessed
- Confidence classification
- Conflicting evidence
- Verification status

Use these confidence classifications.

- **A** — Directly applicable OEM documentation
- **B** — Corroborated technical documentation
- **C** — Reputable secondary reference
- **D** — Owner-reported information
- **E** — Estimated or illustrative
- **UNKNOWN** — Insufficient evidence

Track confidence independently for component identity, geometry, location, specification and procedure.

**A verified torque specification does not authenticate the dimensions or location of its corresponding 3D model.**

Never invent missing technical information.

Never use another vehicle's specification without documented applicability.

Never expose complete VINs or private identifiers.

## 3. Rebuild the mechanical geometry

Replace simplistic boxes, cylinders and generic placeholders with detailed, mechanically appropriate geometry wherever reference evidence permits.

Model each vehicle from its actual architecture.

Establish a consistent coordinate system, physical scale, vehicle centerline, axle centers, ground plane, wheelbase, track width and dimensional reference points.

Use metric units internally with selectable imperial display.

Develop detailed geometry for:

### Body and structure

- Frame rails and unibody reinforcements
- Front and rear subframes
- Crossmembers
- Body mounts
- Floor pans
- Firewall
- Rocker panels
- Wheel housings
- Hood and hinges
- Doors and hinges
- Tailgate and liftgate
- Bumpers and reinforcement structures
- Glass, seals and exterior trim
- Lighting assemblies
- Underbody shielding
- Pickup bed and supporting structure

### Engine

- Engine block and cylinder bores
- Cylinder heads
- Combustion chambers
- Pistons, rings and wrist pins
- Connecting rods
- Crankshaft and counterweights
- Main and rod bearings
- Camshafts
- Lifters, pushrods and rocker arms where applicable
- Valves, springs, retainers and guides
- Timing chains, gears, guides and tensioners
- Valve covers
- Intake manifold and runners
- Exhaust manifolds
- Throttle body
- Fuel rails and injectors
- Ignition components
- Oil pump, pickup, galleries and pan
- Cooling passages
- Accessory drive
- Engine mounts
- Sensors and actuators

### Transmission and drivetrain

- Bellhousing
- Torque converter or clutch where verified
- Transmission casing
- Gearsets and shafts
- Valve body and solenoids where applicable
- Selector mechanism
- Transmission mounts
- Driveshafts
- Universal joints
- Center support bearings
- CV joints and boots
- Transfer case where equipped
- Differential housing
- Ring and pinion gears
- Differential carrier
- Spider gears
- Axle shafts
- Bearings, seals and retainers

### Suspension and steering

- Control arms
- Ball joints
- Steering knuckles
- Tie rods
- Steering rack or steering gearbox
- Steering shaft
- Stabilizer bars and links
- Springs and dampers
- Leaf springs, shackles and U-bolts
- Bushings
- Wheel hubs
- Wheel bearings
- Wheel studs and lug nuts

### Brakes

- Master cylinder
- Brake booster
- Hydraulic lines and hoses
- ABS hydraulic assembly
- Rotors and drums
- Calipers and mounting brackets
- Pads and shoes
- Pistons and slide pins
- Parking brake hardware
- Wheel speed sensors

### Additional systems

- Fuel tank, pump, sender and lines
- EVAP equipment
- Radiator and cooling fans
- Water pump and thermostat
- Coolant hoses
- Heater core
- Air conditioning components
- Exhaust pipes and catalytic converters
- Oxygen sensors
- Mufflers and hangers
- Battery and cables
- Alternator and starter
- Fuse boxes and relays
- Control modules
- Wiring harnesses
- Ground connections
- Dashboard and instrument cluster
- Seats, pedals and controls

Include individual fasteners wherever documented.

Model flanges, mounting ears, machined surfaces, casting features, bolt holes, ribs, realistic wall thicknesses, washers, retaining clips, gaskets and seals.

Ensure components physically connect at their intended attachment points.

Prevent floating components, impossible intersections, misaligned shafts and disconnected mounting hardware.

Use reference-derived dimensions whenever available.

Label all reconstructed or estimated geometry honestly.

## 4. Implement a true mechanical assembly graph

Give every component a stable vehicle-specific identifier.

Create structured relationships representing:

- Parent assemblies
- Child components
- Attachment points
- Fasteners
- Mechanical connections
- Electrical connections
- Fluid connections
- Rotational axes
- Degrees of freedom
- Removal prerequisites
- Installation prerequisites
- Service dependencies
- Shared hardware

Every fastener should identify:

- What it secures
- What it threads into
- Associated washer or nut
- Quantity
- Location
- Thread specification
- Length
- Material or grade
- Socket or tool requirement
- Torque specification
- Torque angle
- Tightening sequence
- Replacement requirement
- Thread preparation requirements
- Access prerequisites
- Manufacturer service reference

Only populate verified fields.

Highlight both mating components when a fastener is selected.

Distinguish between documented fastener locations and representative examples.

## 5. Create a professional exploded-view engine

Substantially improve the existing exploded-view system.

Implement:

- Continuous explosion from 0% to 100%
- Smooth animated disassembly and reassembly
- Independent movement per assembly
- Nested subassembly exploration
- Assembly-specific explosion directions
- Movement constrained to mechanical axes
- Collision-aware separation
- Fastener extraction along bolt axes
- Ghosted original positions
- Connection lines
- Parent-child relationship visualization
- Component isolation
- Multi-component selection
- Hide, restore and invert visibility
- Adjustable transparency
- Section planes
- Interactive cutaways
- Internal component inspection
- Assembly breadcrumbs
- Automatic camera framing
- Undo and redo
- Saved inspection views

Provide progressive detail levels.

- **Level 0** — Complete vehicle
- **Level 1** — Major vehicle structures
- **Level 2** — Mechanical systems
- **Level 3** — Individual assemblies
- **Level 4** — Serviceable components
- **Level 5** — Internal mechanisms
- **Level 6** — Fasteners, seals and retaining hardware
- **Level 7** — Documented manufacturing and dimensional detail

Create a separate service-disassembly mode using verified removal procedures.

Never represent an illustrative explosion sequence as the correct service procedure.

## 6. Create interactive component intelligence

Selecting any component should open a technical dossier containing all applicable verified information.

Include:

- Component name and alternative names
- Manufacturer part numbers
- Superseded part numbers
- Location
- Function
- Operating principle
- Internal construction
- Connected components
- Mechanical dependencies
- Electrical dependencies
- Normal operating behavior
- Common failure modes
- Associated symptoms
- Diagnostic trouble codes
- Inspection procedures
- Expected measurements
- Connector information
- Related fuses and relays
- Ground locations
- Required tools
- Removal and installation references
- Torque specifications
- Safety precautions
- Source citations
- Confidence classification

Provide actionable controls for:

- Locate
- Focus
- Isolate
- Explode
- Show internals
- Show mounting hardware
- Show connected systems
- Show electrical circuit
- Show diagnostic procedure
- Show removal dependencies
- Compare specifications
- Open source reference
- Add to repair checklist
- Save component
- Add personal notes

Allow the user to click any connected component and navigate directly to its location within the 3D assembly.

## 7. Build a vehicle-specific electrical simulator

Develop a structured electrical network containing:

- Batteries
- Fuses
- Fusible links
- Relays
- Switches
- Sensors
- Actuators
- Control modules
- Connectors
- Splices
- Harness branches
- Grounds
- Communication networks

Create synchronized 2D schematic and 3D vehicle views.

Selecting an electrical component should highlight its corresponding circuit and physical location.

Allow users to trace:

- Battery supply
- Ignition-switched supply
- Protected circuits
- Relay control
- Relay contacts
- Sensor reference voltage
- Sensor signals
- Module inputs and outputs
- Ground returns
- Shared electrical dependencies

Implement educational fault simulations for open circuits, high resistance, poor grounds, failed relays, failed sensors, supply interruptions and short circuits.

Provide a virtual multimeter, voltage-drop demonstration, continuity tester and simulated scan-tool interface.

Distinguish simulated readings from manufacturer specifications.

Actual connector terminals, wire colors, splice identifiers, ground identifiers and routing require configuration-specific documentation.

Do not invent them.

## 8. Implement mechanically consistent animations

Develop interactive animations for:

- Four-stroke combustion
- Piston and connecting rod movement
- Crankshaft rotation
- Camshaft rotation
- Valve operation
- Timing mechanisms
- Accessory belt movement
- Alternator operation
- Starter engagement
- Oil circulation
- Coolant circulation
- Fuel delivery
- Intake airflow
- Exhaust flow
- Transmission power transfer
- Differential operation
- Steering
- Suspension travel
- Hydraulic braking
- Relay operation
- Electrical current flow

Use physically consistent relationships, constrained joints, correct rotational axes and documented ratios where available.

Include pause, play, slow motion, frame stepping, direction indicators and synchronized explanatory information.

Offer transparent housings and cutaway views while mechanisms operate.

Clearly identify conceptual animations.

## 9. Expand vehicle-specific diagnostics

Preserve and expand every existing owner case.

Give particular attention to:

### Mazda B4000

Fuel gauge, temperature gauge, senders, instrument cluster, starting circuit, PCM diode, lighting and RWD drivetrain.

### Jeep Grand Cherokee WJ

P0505, immediate key-on behavior, IAC circuits, PCM supply and grounds, P0161, California emissions, dual catalysts, four oxygen sensors, oil leakage, exhaust overheating and power windows.

### Kia Sorento

Shift interlock, blocked reverse selection, brake switch, battery drain, tracker wiring, P0106, C1260, C1282, C1283, C1513 and applicable recalls.

### Chevrolet Equinox

Transmission range problems, selector cable, bushings, 6T45, ABS faults, brake booster relay and cooling fans.

### Dodge Grand Caravan

TIPM, starting, charging, limp mode, cooling fans, rear blower, fuse identification and existing training cases.

Build evidence-based diagnostic decision trees with:

- Reported symptoms
- Applicable configurations
- Safety restrictions
- Possible causes
- Supporting evidence
- Contradictory evidence
- Required tools
- Test prerequisites
- Expected results
- Actual result entry
- Pass, fail and inconclusive branches
- Next diagnostic action
- Repair verification
- Service documentation

Never declare a component defective solely because a fault code exists.

Do not recommend unsafe bypasses or unsupported procedures.

Preserve all existing fire-risk and recall warnings.

## 10. Achieve professional rendering quality

Use the existing profile photography as the visual quality target for the interactive models.

Improve:

- Vehicle silhouettes
- Body curvature
- Panel gaps
- Surface continuity
- Headlights and reflectors
- Grille geometry
- Glass and window seals
- Wheels and tire tread
- Interior materials
- Engine casting textures
- Machined metal surfaces
- Rubber and plastic materials
- Wiring insulation
- Realistic fastener finishes

Implement physically based rendering where practical.

Use:

- Environment reflections
- Ambient occlusion
- Contact shadows
- Anti-aliasing
- Normal maps
- Roughness maps
- Procedural textures
- Accurate material properties
- Realistic lighting
- High-quality surface normals
- Adaptive level of detail
- Mesh instancing
- Geometry batching
- Compressed glTF or GLB assets

Preserve the dark industrial LLamasGarage identity, orange accents and existing navigation.

Every angle must render actual 3D geometry.

Do not substitute photographs or flat image projections for functional mechanical models.

## 11. Optimize for my hardware

Primary performance target:

- NVIDIA GTX 1660 SUPER
- 6 GB VRAM
- 16 GB system RAM
- 1920 × 1080 display

Provide Low, Medium, High, Ultra and Automatic presets.

Target 60 FPS during ordinary navigation where achievable.

Load expensive geometry only when required.

Stream detailed subassemblies on demand.

Implement adaptive resolution, frustum culling, resource disposal and rendering suspension when idle.

Measure actual frame rates, frame times, memory consumption, draw calls, triangle counts and loading times.

Report the hardware used for every benchmark.

Preserve mobile compatibility, offline operation, GitHub Pages hosting and existing fallback views.

Avoid mandatory paid services.

## 12. Implement a research and accuracy dashboard

Create a per-vehicle engineering coverage dashboard showing:

- Total components
- Documented components
- Estimated components
- Missing assemblies
- Verified fasteners
- Verified torque specifications
- Verified part numbers
- Verified electrical circuits
- Verified connector terminals
- Verified dimensions
- Diagnostic coverage
- Source count
- Outstanding research
- Conflicting information

Allow filtering the model by verification status.

Provide an optional confidence overlay.

- **Green** — Directly verified
- **Blue** — Corroborated
- **Yellow** — Secondary reference
- **Orange** — Owner reported
- **Purple** — Estimated geometry
- **Gray** — Unknown

**Never calculate a completion percentage without a defensible inventory denominator.**

Make missing information visible and searchable.

## 13. Development and validation strategy

Start with one exceptionally detailed reference assembly.

Use the 1994 Mazda B4000 rear axle and driveline.

Develop its housing, differential, shafts, bearings, seals, brakes, mounting hardware, leaf springs, U-bolts, driveshaft, universal joints and center support arrangement according to the applicable references.

Verify the actual axle and equipment before assigning exact internal components or specifications.

Use this assembly to establish a reusable quality standard.

Then apply that standard systematically across every vehicle and every supported mechanical system.

Do not stop after the initial assembly.

Maintain a persistent task ledger, research register, coverage matrix and implementation history.

Use incremental, reviewable changes.

Run the existing validation suite:

```sh
node scripts/check-guide.js
node scripts/check-hub.js
node scripts/check-workshop.js
node scripts/check-explorer-browser.cjs
```

Expand testing to cover:

- Component dimensions
- Mechanical alignment
- Assembly relationships
- Fastener placement
- Correct reassembly
- Cross-vehicle contamination
- Electrical network consistency
- Source applicability
- Invalid specifications
- Search and deep links
- Animation behavior
- Camera controls
- Clipping planes
- Mobile layouts
- Offline functionality
- Resource leaks
- Browser errors
- Performance regressions

Capture and visually inspect each vehicle from every major camera angle.

Compare the models against legitimate technical references and photographs.

Correct observable deficiencies before claiming completion.

## 14. Non-negotiable execution rules

This is an implementation request.

Do not respond with only a roadmap, conceptual proposal, sample interface or collection of recommendations.

- Write the code.
- Build the geometry.
- Research the documentation.
- Integrate the systems.
- Run the tests.
- Inspect the rendered results.
- Correct the deficiencies.
- Repeat.

Never fabricate technical information.

Never confuse visual detail with mechanical accuracy.

Never claim factory CAD accuracy without factory CAD or equivalent verified dimensional evidence.

Never introduce decorative controls that do nothing.

Never weaken existing tests to conceal failures.

Never delete useful existing functionality.

Never transfer specifications between incompatible vehicles.

Never redistribute restricted technical documentation or unlicensed proprietary assets.

Continue independent work when a particular source is unavailable.

If context limits approach, save a detailed checkpoint so work can resume from the last verified milestone.

Report genuine blockers and unresolved uncertainties.

Provide before-and-after screenshots, actual implementation counts, measured performance, technical sources and remaining coverage gaps.

Keep the existing live website operational.

**Obtain my approval before publishing a new revision.**

## Final acceptance standard

I should eventually be able to select an individual bolt on any inventoried vehicle and immediately understand:

- What it is.
- Where it belongs.
- What it secures.
- What it connects to.
- How it functions.
- What happens if it fails.
- What must be removed to access it.
- Which tools are required.
- Whether it must be replaced.
- Its documented tightening specification.
- Its applicable manufacturer service procedure.
- How confidently each detail has been verified.

I should be able to move outward from that individual bolt through its parent assembly, mechanical system, electrical dependencies and complete vehicle.

Build toward that standard with every engineering decision.

Begin now.
