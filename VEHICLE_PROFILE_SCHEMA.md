# Vehicle profile schema, version 1

The guide is organized as a shared viewer with one or more `vehicleProfiles`. The default is `dodge-grand-caravan-2012` (`body[data-vehicle-profile]`). A vehicle list is shown for profiles that are actually loaded. The 2004 Jeep Grand Cherokee, 1994 Mazda B4000, 2012 Chevrolet Equinox, and 2011 Kia Sorento entries are owner case studies: no VIN, and an approximate procedural body. The first three have no fuse rows. The Sorento engine-bay rows are a secondary transcription and must say the cover label wins. They must not display the Grand Caravan TIPM rows, diagrams, walks, or quiz. Do not add a selector for a profile that is not present.

## Workshop extension

The version 1 profile remains the source for identity, body dimensions, owner cases, guide content and fuse rows. The extension in `assets/workshop-data.js` keys configuration, conditional specifications, evidence checks, functional paths and flow demonstrations by the full vehicle slug. The catalog reads the active profile directly. A missing fuse stays missing. The source registry in `assets/workshop-sources.js` stores document title, scoped applicability, edition or Unknown, URL, section and grade. Each catalog adds the review date. Inherited links have separate availability warnings.

- Part keys consist of the vehicle slug and stable local ID. Each item in `assets/assembly-model.js` has a parent, label, role, local position, movement vector and optional access summary, references and specification keys. Assemblies own child transforms. Mesh ownership determines ray picking. Geometry is grade E independently of record confidence.
- Store a specification once in its profile with its value, units where applicable, applicability caveat and reference key. Attach all relevant fasteners to it. A screw count is independent of the number of torque records. Treat an unconfirmed equipment option as unknown. Never infer pinouts from path order.
- Each evidence check binds a part, question, two branches, verification prompt and references. Preserve existing case IDs when extending the ordered list. A circuit binds part IDs, scoped protection rows and optional supporting references. Physical cavity labels and screenshot indices remain separate.
- The hash accepts `vehicle`, `section=simulator`, `part` and `mode`. Mode-specific keys are `circuit`, `case` or `flow`. Example `#vehicle=jeep-grand-cherokee-2004&section=simulator&part=iac&mode=diagnose&case=case-1`. Use Copy link to generate these from the viewer.
- Notes, saved items, checklist state and quality preferences use localStorage under `garage-workshop-1/<slug>`. They do not enter a link or network request. Avoid storing personal identifiers.
- Run `node scripts/check-workshop.js --index` after changing labels, IDs or indexed values. This regenerates the compact all-vehicle search index without building other vehicles in the browser. Run all checks in [WORKSHOP.md](./WORKSHOP.md) before deploying.

## Required fields

```js
{
  schemaVersion: 1,
  id: "make-model-year",             // stable, lowercase slug
  identity: {
    year: 2012, make: "Dodge", model: "Grand Caravan",
    market: null, trim: null, powertrain: null
  },
  coverage: {
    ownerGuide: "exact publication name / edition",
    userFuseImages: true, serviceManual: false,
    trimVerified: false,
    options: "State what is unknown; preserve if-equipped qualifiers"
  },
  model: {
    kind: "three-webgl-procedural",
    geometry: "photo-referenced procedural exterior calibrated to published body and axle dimensions, plus approximate selectable under-hood and underbody massing; no factory CAD",
    proportions: { width: 1.71, length: 4.4, height: 1.47 }, // scaled from 2012 Dodge published exterior dimensions
    palette: { body: "#641116" }, // approximate Redline 2 Coat Pearl from user-provided report
    cameraViews: {
      exterior: { position: [4.5, 2.8, -5.4], target: [0, .82, 0] },
      underside: { position: [3.3, -2.2, -2.2], target: [0, .32, 0] }
    },
    scenes: ["exterior", "underhood", "underside", "exploded"]
  },
  data: {
    fuses: [], groupInfo: {}, guides: [],
    components: {}, scenarios: {}
  },
  provenance: {
    manual: "direct primary-source URL",
    screenshots: "user-supplied source description"
  },
  trainingDataSynthetic: true
}
```

## Record conventions

- A fuse record includes `visualIndex` (or the existing `n` field), `blockId`, and `cavity` as separate values. Do not infer one from another. Different vehicles may have separate underhood and instrument-panel number sequences. For the current source set, screenshot references #1–58 and Mopar cavity J12 are deliberately distinct.
- Add source and confidence metadata at the record level when the data is not uniformly sourced, e.g. `{sourceId:"owner-guide", page:"109", confidence:"manual-confirmed"}` or `{sourceId:"user-image-2", confidence:"visual-transcription"}`. A user screenshot is not automatically an OEM physical-location diagram.
- Mark optional equipment as conditional. Unknown market, trim, engine, and option fields stay `null` or “unknown” until a document tied to that configuration supports them. A VIN alone must not be used to assert equipment or eligibility.
- Symptom guides are general owner-level observations and should state what they cannot prove, a result-dependent next step, and when to stop. Cite vehicle-specific limits to the relevant owner publication.
- Simulator scenarios must be explicitly synthetic (`trainingDataSynthetic: true`). Every reading, failure cause, scan result, wiring path, and repair is invented for practice, never telemetry or an OEM diagnostic threshold. Do not include invented DTCs.
- Components are approximate selectable labels/roles/positions for the model. Do not represent connector pins, wire colors, internal construction, or actual OEM routing without sourced service data and careful review.
- A personal repair report or historic price quote is a case-study artifact, not authoritative service data. Keep it as a separately labeled source with author/date/context and verify each technical claim before turning it into a reusable profile fact.

## Optional profile extensions

`assets/system-diagrams.js` and `assets/reported-issues.js` key extra sections by profile id. A profile with no entry hides that section, so the shared page does not need a rewrite to add a vehicle. Diagrams must say they are not OEM wiring diagrams. Recall records must name the source, the retrieval date, and who the campaign can include. Do not turn complaint counts or recall lists into a ranked "top problems" list. Do not store a VIN in either file.

`assets/training-lab.js` is the walkthrough, quiz, and component-role layer for the current profile. Quiz scores and saved fuses stay in the browser. A practice card must say it is not a professional certificate. Component terminals are functional roles, not connector pin numbers. Manufacturer communications in `assets/mfr-comms.js` must name the NHTSA file, the retrieval date, and the product row. Paraphrase the public summary. Do not paste a bulletin, and do not invent a document number.

## Adding a profile

1. Gather the exact year/make/model owner publication and any vehicle fuse images. Record market/trim/powertrain only when those records establish them.
2. Transcribe references with labels and ratings, then independently compare against primary source pages. Preserve the original picture index separately from molded cavity codes.
3. Add owner-guide citations, per-feature uncertainty, and coverage notes. Keep all unverified fields explicit.
4. Add approximate model component definitions and only sourced component roles. Keep one generic geometry/template until legitimate profile geometry data exists; do not imply exact factory CAD.
5. Add symptom guides and synthetic training scenarios only with the boundary labels above.
6. Add the profile object to `vehicleProfiles`; run shared search, guide, print, and model rendering from the active profile. Expose switching when the profile is loaded and every control consumes it. A case-study profile may ship with an empty fuse list and a labeled coverage gap. Do not fill that gap with another vehicle's fuse rows.

## Current profile coverage

The embedded 2012 Dodge Grand Caravan profile uses the linked Mopar Owner Guide, a secondary StartMyCar fuse-table cross-check, the user-supplied fuse reference screenshots and exterior photos, and clearly labeled general training content. Its locally bundled Three.js viewer has a photo-referenced body contour, cut side-window openings, wheel arches and axle stations calibrated to published wheelbase/overhang/track dimensions, reference-size tires, split-spoke wheels, and the published 2/2/3 seating layout, plus an exploded structure view, wireframe overlay, selectable approximate under-hood and underside parts, a label toggle, and Canvas fallback. The underbody scene shows generic FWD transaxle/half-shafts, exhaust, tank, and suspension massing informed by the published FWD, MacPherson front, and twist-beam rear layout; it is not a repair/lifting diagram or exact OEM routing. The SE trim and Redline 2 Coat Pearl color are taken from the user-provided vehicle-report screenshot and have not been independently decoded; wheel option and exact body configuration are not confirmed by VIN. The model surfaces and parts remain educational approximations, not factory CAD. It does not provide service-manual wiring, connector pinouts, live diagnostic codes, or vehicle telemetry. See `assets/THIRD_PARTY_NOTICES.md` for bundled-runtime licensing.
