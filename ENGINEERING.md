# Engineering notes

## Keep the sketches small

Make the smallest clear change that solves the problem. Leave unrelated
formatting alone. Give each function one job, name the coordinate system or
unit when it matters, and use blank lines between logical steps. Keep
handwritten source files under 500 lines. Split by responsibility if needed.

## Preserve the experiment

Keep simulation, drawing and input easy to distinguish. Use elapsed time or
a fixed simulation step so faster displays don't speed up the animation.
Keep desktop assets inside the sketch’s `data/` folder and pinned libraries
in `code/`. Document their source and license when updating them.

Keep the 2015 gameplay, frame rates and controls intact in Original. Use
Compare to check both editions at the same size with shared pointer input.
If a function moves, update its source link in `docs/catalog.js`.

## Check what the viewer sees

Reproduce the issue before fixing it. Build affected sketches and exercise
the controls. For shared changes, run the full gallery and sketch checks.
Keep generated output and isolated test settings under `.work/`.

For the gallery, check a narrow screen, a keyboard, touch and reduced motion.
Pause work when hidden. A direct sketch link should survive a reload and
the back button should return to the gallery. Measure before optimizing.

Keep documentation focused on how to run the work and why a constraint
matters. Leave diagnostic logs and review history out of the repo.
