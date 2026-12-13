# Karpo NYC Walk

A first-person concept prototype for discovering real date locations around Washington Square Park. Live preview: https://leoeatle-mp.github.io/karpo-nyc-walk-demo/

Walk with WASD or the mobile direction buttons, drag to look around, choose an exploration target, and collect up to three places. Reorder the plan and open Google Maps walking directions. The route stays in the current browser's local storage and can be cleared or downloaded. No analytics are sent to a server.

Building footprints and roof heights come from NYC Open Data dataset `5zhs-2jue`. Place names, addresses, and coordinates are a fetched snapshot of dataset `43nn-pn8j`. The scene contains 593 footprint records and six selected venues. Washington Square Arch uses a modeled opening at its footprint instead of a solid extrusion. Park paths, furniture, planting, materials and the arch's visual treatment are illustrative. The prototype does not supply live opening hours, prices, availability, indoor photography or verified walking distances. Navigation uses the order chosen by the visitor.

## Edit and build

Editable files are under `src/`. `app.js` owns movement, place data and planning. `enhancements.js` adds persistence, search, direction guidance, reordered routes and scene details. `base.css`, `details.css` and `template.html` control presentation. The JSON files are public-data snapshots. Three.js r128 is bundled so the page has no remote rendering dependency.

Run `python3 build.py` to regenerate the standalone `index.html`. GitHub Pages serves the repository root from `main`.

## Browser checks

With Python Playwright and Chromium available, run `python3 check_browser.py`. The checks cover typed search, drawer behavior, route order and persistence, navigation parameters, route export, first-person movement, landmark passage collision, direction guidance, modal controls, and mobile layout. Headless checks use software WebGL.

## Focused cafe study

`cafe.html` narrows the experience to a single storefront and two sidewalk tables. The green framing and domed canopy reference the existing credited Caffe Reggio photo; table arrangements, planting and interior are a concept design, not a surveyed reconstruction. Switch between facade/table views or use “推门，进去坐坐” for a continuous approach, hinged-door opening and entry at human eye height. Once inside, WASD or the mobile direction pad moves the viewer; dragging turns the view. Doorway, walls, counter, tables and bench constrain movement, and the door opens when approached so the viewer can walk back out. The bar/seating buttons turn the viewer toward those details. Reduced-motion preferences skip the entry animation. Interior details include a coffee grinder, espresso controls, a glass pastry display, shelving, paneled walls, woven upholstery, tiled floor and original decorative art. Exterior details include painted-wood grain, canopy seams, gold window lettering, threshold, bicycle and downpipe. Drag to orbit, zoom, turn on evening lighting and compare the original photo. Interior camera rotation and zoom stay within the small shop. The map's cafe button opens this scene, and the scene links back to the full map. A single virtual guest uses the same Mixamo asset and the validated retargeted idle clip.

Editable files are `src/cafe-template.html`, `src/cafe.css`, `src/cafe.js`, `src/cafe-details.js` and `src/cafe-walk.js`. `python3 build.py` builds both pages; `python3 build_cafe.py` builds just the cafe. `python3 check_cafe.py` checks camera presets, lighting, the reference photo, focus handling, mobile sizing, dragging and zoom. `python3 check_walk.py` checks continuous entry, the hinged door, movement clearance, keyboard/touch walking and first-person looking. All assets are bundled in the page.

## Cafe object interactions

After entry, a persistent action panel offers ordering, collecting a counter cup and sitting inside. Scene labels also identify visible interaction points. Brewing shows progress and a ready cue; the held cup shows its drink and remaining sips. Carry a cup to a seat and drink while seated. A stop button cancels guided walking. The pickup button collects the cup filled by the chosen drink. Design references and limitations are documented in [INTERACTION-NOTES.md](INTERACTION-NOTES.md). Each button walks along a collision-checked route before acting; movement keys cancel the approach. The center crosshair still supports direct object use. `python3 check_guided.py` checks a fresh-load flow on desktop and touch/mobile using visible controls only, with normal entry motion and no camera repositioning through the debug API. Set `CAFE_URL` to run the same flow against the published page.

Click cups to pick them up, sip three times and return them to their original saucers. Click a chair or bench to sit at a lower eye height; stand with the action button or Space. Click the machine or menu to choose espresso, cappuccino or latte and run a short steam animation that refills a counter cup. These are local simulated actions and send no orders or payments. On desktop, aim at an object and press E or use its contextual button; mobile supports direct taps and larger cup hit areas. Menus pause movement. `src/cafe-interactions.js` owns these actions; `python3 check_interactions.py` checks the complete click/drink/brew/seat sequence and mobile pickup.

## Virtual pedestrians

Eight textured virtual pedestrians walk on prechecked segments around the park and Caffe Reggio, pause at their endpoints and stop when the viewer is too close. Use “街上行人” to find them, including on mobile. They use a shared character with varied heights and trouser colors. These are animated 3D characters, not live visitors or photorealistic scans. Reduced-motion preferences stop their animation; help and place dialogs pause simulation.

The Michelle character and the Soldier walking/idle animation are from the [three.js examples](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf), originally credited to [Mixamo](https://www.mixamo.com/). Only Michelle is rendered; Soldier supplies motion. Loader and skeleton utilities are three.js r128 under the bundled MIT license. Assets are embedded in the built HTML so no external model CDN is required. Run `python3 check_people.py` for skin-deformed height, walking, collision clearance, pause behavior and mobile entry checks.

This is an independent concept exercise, not a production Karpo service. The supplied Karpo logo remains its owner's asset. Three.js is distributed under its MIT license in `src/LICENSE.three.txt`.
