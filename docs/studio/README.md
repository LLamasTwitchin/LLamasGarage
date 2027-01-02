# Sorento XM · Park interlock study

[Open the interactive shifter](https://llamastwitchin.github.io/LLamasGarage/index.html#vehicle=kia-sorento-2011&section=simulator&part=selector&mode=parts&isolate=selector&spread=0)

![Original Blender render](selector-blender-preview.jpg)

## Explore

In the Sorento simulator choose **Shifter**. Select a mesh, then use **Focus** or **Isolate**. Use **View assembly** to return to the group. **Explode shifter** moves the fasteners and knob first, releases the cover and cable hardware, then separates the pivot and internal parts. **Assemble** reverses that motion.

Turn on **Transparent housing**. Try shifting with the simulated brake released. The lever stays in Park. Choose **Apply brake**, then **Try shift** to see the actuator, cam and lever move. **Return to Park** resets the illustration. The cam, actuator and connector shortcuts open the existing parts records and their diagnostic links.

![Mechanism with cover hidden](lock-detail.jpg)

The [SC124 campaign illustration, pages 7–9](https://static.nhtsa.gov/odi/rcl/2015/RCRIT-15V626-8157.pdf#page=7) informs the cam and retaining pin relationship. The model assumes normal electrical operation. The gate, contact arrangement, grip, spring anchoring, cam profile, timing, materials and motion are illustrative. No measured fit, wire assignments, service sequence, recall eligibility or fault diagnosis follows from the animation. Do not use it to force or bypass the lock.

## Visual comparison

The same route and quarter camera were used with the original procedural fallback and with the GLB loaded. The camera fits each assembly to its bounds.

| Original fallback | Blender model in Three.js |
| --- | --- |
| ![Before](before.jpg) | ![Assembled](assembled.jpg) |
| ![Transparent cover](transparent.jpg) | ![Lever moved](released.jpg) |

![Staged exploded view](exploded.jpg)

## Build from the repository root

Use Blender 4.5.18 LTS with bundled Python. The generator starts a clean scene. Run in a separate background process. Regeneration overwrites the generated scene, GLB, maps and two studio renders. Save hand edits under another filename first.

~~~sh
blender --background --factory-startup --python-exit-code 1 --python tools/blender/sorento-shifter.py
node scripts/check-shifter-asset.cjs
node scripts/check-selector-studio.cjs
~~~

The browser test uses Playwright with Chromium and writes the five comparison views. Set PWEXE for an alternative local Chromium executable. Blender exports a compressed editable [scene](../../tools/blender/sorento-shifter.blend) before batching static geometry within each component by material. The [generator](../../tools/blender/sorento-shifter.py) keeps moving plunger and cable surfaces separate. The runtime uses the site's local Three.js r145 and GLTFLoader. The [GLB](../../assets/models/sorento-shifter.glb), [component map](../../assets/models/sorento-shifter-map.json) and [materials](../../assets/models/sorento-shifter-materials.json) use selector-local coordinates with Y up. Component origins are drawing coordinates. Keep physical measurements separate.

## v72 validation

- 21 mapped component IDs, 70 mesh primitives, 38,948 triangles and 13 finishes. GLB size fell from 1,281,548 to 781,628 bytes (39% smaller).
- Playwright 1.64.0 on headless Chromium at 1500 × 980 exercised missing-asset fallback, transparent cover, locked input, release, reset, staged spread and reversal, toolbar shortcut, focus and isolation. A second browser context installed the service worker and reloaded offline. No page errors were recorded.
- One local run measured 4 ms for GLB resource transfer, excluding parse and render. The browser sampled 16 animation callbacks over 1.45 s, roughly 10 fps. This short headless sample includes UI work and does not measure native GPU throughput.
- Workshop index, asset structure and guide checks passed. The editable source stays outside the offline asset list.
