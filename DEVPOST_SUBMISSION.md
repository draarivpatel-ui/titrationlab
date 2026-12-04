# TitrationLab Devpost submission

Live demo: [https://aariv.xyz/titrationlab/](https://aariv.xyz/titrationlab/)
Demo video: [local MP4](video/demo.mp4)

## Inspiration

Titration curves are often taught as static diagrams to memorize. That hides the dilution, equilibrium chemistry and indicator reasoning that give the curve its shape. TitrationLab was built fresh during the November 23-25, 2026 STEM Innovation Challenge work window to make those relationships visible in an offline interactive workbench.

## What it does

TitrationLab models strong-acid/strong-base and monoprotic weak-acid/strong-base titrations as one static page. A student or educator can choose a preset or enter acid concentration, acid volume, base concentration, maximum titrant volume, weak-acid Ka, curve resolution and a comparison indicator.

The canvas chart updates immediately with the curve, equivalence volume, buffer region, indicator transition window and a movable inspection point. Readouts include equivalence volume and pH, initial and final pH, pKa, buffer bounds, hydrogen-ion and hydroxide-ion concentrations and charge-balance residual. A meter-style table separates exact model pH from the two-decimal value a classroom meter would display, and the curve can be downloaded as CSV.

The 1-click "Run 30s Judge Demo" control loads the classic acetic acid buffer preset, solves the live charge-balance model, moves the inspection point to half equivalence and opens an above-the-fold proof card comparing exact Henderson-Hasselbalch half-equivalence pH, solved equivalence pH and the phenolphthalein indicator-window verdict.

## How we built it

The app uses dependency-free HTML, CSS, JavaScript and Canvas. The chemistry core is a separate ES module shared by the browser and Node tests.

At each titrant volume the solver writes charge balance. For a weak acid it combines charge balance, mass balance, water autoionization and the Ka equilibrium expression. It scans pH from -2 to 16 in 0.05 steps to bracket the sign change, then applies 100 bisection iterations. This avoids forcing weak-acid equivalence to pH 7.

## Challenges

The main challenge was avoiding a curve stitched together from approximations. Dilution changes every concentration after each addition, and water autoionization matters near neutrality and in dilute solutions. Keeping those effects in one equation made the solver more general and testable.

The interface also needed to state its limits. The finished page includes validity assumptions, a dilute-solution warning, a warning when the plotted range stops before equivalence and a clear distinction between a model and an instrument measurement.

## Accomplishments

- The acetic-acid preset reports equivalence at 50.00 mL and pH 8.7219, close to the independent hydrolysis estimate of about 8.72.
- Phenolphthalein is correctly recommended for that preset because its transition window contains the basic equivalence point.
- The judge-demo proof card reports PASS only when exact half-equivalence pH agrees with Henderson-Hasselbalch within 0.0007 pH and the solved equivalence point is inside the recommended indicator transition window.
- The unit suite has 58 deterministic test cases with 130 assertion statements.
- The browser harness adds 20 browser-level checks, including rendered readouts and console hygiene.
- The app is offline, dependency-free and exportable without accounts, keys, network access or a build step.

## What we learned

Solving the full charge balance is more honest than combining separate strong-acid, buffer, equivalence and excess-base approximations. The work also reinforced that scientific software needs visible assumptions and display precision that matches the instrument being represented.

## What's next

Next steps are diprotic and polyprotic acids, weak-base titrations, activity-coefficient corrections, temperature-dependent Kw, mixture titrations and a comparison mode that overlays two experiments. A classroom worksheet export and a deeper accessibility audit for data-heavy interaction would also be useful.
