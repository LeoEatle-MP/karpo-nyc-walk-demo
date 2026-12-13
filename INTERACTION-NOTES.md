# Café interaction design notes

This iteration applies published guidance, not interviews or an expert review of this prototype.

- Nielsen Norman Group, [10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/): show system status, use familiar real-world actions, provide a visible way to cancel, and make actions recognizable without recall.
- [Game Accessibility Guidelines — interactive elements](https://gameaccessibilityguidelines.com/ensure-interactive-elements-virtual-controls-are-large-and-well-spaced-particularly-on-small-or-touch-screens/): give controls generous hit areas and spacing; small precise targets also cause problems with mouse input.

Applied to the small café:

- Visible scene labels for ordering, collecting a cup and sitting, backed by the persistent action panel. Labels are limited to the camera view, screened for foreground occlusion, and updated at a reduced rate.
- A changing next-step prompt, brewing progress, ready-to-collect emphasis and drink/remaining-sip status.
- A visible stop button during guided walking; manual walking still interrupts the route.
- Carry the cup to a seat, drink while sitting, stand and return it. Disable sipping while the sip animation runs or the cup is empty.
- Bind guided collection to the cup refilled by the selected drink, fixing the case where a latte order collected a different default cappuccino.

Validation: `check_guided.py` starts at the normal entry control and uses visible controls on desktop and a 390×844 touch viewport. It checks route cancellation, brewing progress, correct ordered drink, carrying a cup to a seat, consuming all three sips, standing and returning the cup. `check_walk.py` covers entry, door clearance, collision, movement and modal pause behavior. These are Chromium checks with software WebGL and touch simulation; they do not establish real-device Safari behavior or user-tested usability.
