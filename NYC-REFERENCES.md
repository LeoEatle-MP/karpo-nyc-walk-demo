# NYC street reference review

Reviewed actual exterior photographs of Minetta Tavern (113 MacDougal Street), Washington Square Park and the existing credited Caffe Reggio photograph. Retrieved via the workspace google-places-3p skill. The new Minetta/Park results had no authorAttributions; those photographs are internal reference only and are not included in this repository or the public demo.

Reference locations:
- https://www.google.com/maps/search/?api=1&query=Minetta+Tavern+113+MacDougal+Street+New+York
- https://www.google.com/maps/search/?api=1&query=Washington+Square+Park+New+York
- https://www.google.com/maps/search/?api=1&query=Caffe+Reggio+119+MacDougal+Street+New+York

## Findings from the images

The Minetta corner photograph shows narrow adjacent brick facades, tall windows, projecting metal fire escapes, varied shop fronts and cornices, projecting signage, window air conditioners, a concrete sidewalk distinct from the road, tree pits, bicycles and parked cars. The park photograph shows the arch's relief carving, panel divisions, substantial stone bases, black lanterns and much more complex surrounding buildings. The existing model does not reproduce these individual structures.

Comparing the prototype at Caffe Reggio exposed a specific bug: the shared window budget was exhausted on buildings around the park before reaching the venues. Venue streets appeared as blank tall brick walls. A large floating octahedron obscured the photographed shop.

## Implemented correction

Prioritize window geometry around the selected venues within a bounded instance budget. Remove floating world markers while retaining the HUD and place list. Add limited instanced shop glazing, projecting fire escape studies and window AC units on accessible wall edges around venues. Keep the Caffe Reggio photograph unobstructed. All new facade details are illustrative, rather than surveyed matches to individual buildings. No new reference photograph was published.

## Remaining gap

The prototype still needs verified street/curb geometry, building-specific facade proportions and materials, accurate park landscaping and a detailed arch. A photograph on a flat plane is not a reconstructed storefront. This iteration must not be described as a photoreal city, scanned NYC, or a faithful street recreation.

## Validation

Build and existing desktop/mobile interaction suite pass. During testing a larger instance budget made mobile software rendering too slow; reduced the budget to 8,500 windows and limited detailed frontage work to approximately 36 edges before re-running successfully. The whole neighborhood has not been visually verified against street imagery.
