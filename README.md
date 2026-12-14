# Processing Sketchbook

[![A ribbon of light from Harmonic. Play the sketchbook in your browser.](docs/art/cover.png)](https://seasalim.github.io/processing/)

**[Play all eleven sketches](https://seasalim.github.io/processing/)** · [Download the sketchbook](https://github.com/seasalim/processing/archive/refs/heads/main.zip)

Salim Alam’s 2015 experiments with particles, light, geometry and games.
Try moving the sky in [Nightfall](https://seasalim.github.io/processing/#nightfall)
or finding the otter in [Loupe](https://seasalim.github.io/processing/#loupe).

The gallery pairs each live browser interpretation with a **Processing frame**
captured from the desktop sketch. The original Rain and Harmonic source files
are identical. Buildings and Nightfall differ mostly in frame rate. Both
pairs are preserved here, with distinct interpretations in the browser.
The game starts muted in the browser. Use the sound button to enable the
arcade tones when Web Audio is available.

## Run in Processing

1. Download [Processing](https://processing.org/download/) and select Java Mode.
   The collection has been tested with [Processing 4.5.8](https://github.com/processing/processing4/releases/tag/processing-1436-4.5.8) on Windows.
2. Clone the repository or extract the ZIP. Keep each sketch’s folder intact.
3. Open the matching `.pde` file, such as [nightfall/nightfall.pde](nightfall/nightfall.pde), and press **Run**.
   No additional library installation is needed.

| Play in the browser | Processing source | Desktop controls |
| --- | --- | --- |
| [Nightfall](https://seasalim.github.io/processing/#nightfall) | [nightfall.pde](nightfall/nightfall.pde) | Move right to darken the sky. |
| [SMPTE](https://seasalim.github.io/processing/#smpte) | [smpte.pde](smpte/smpte.pde) | Hold the mouse button to freeze the countdown. |
| [Rain](https://seasalim.github.io/processing/#rain) | [rain.pde](rain/rain.pde) | Hold and move to change the direction of new drops. |
| [Angry Pigs](https://seasalim.github.io/processing/#angrypigs) | [angrypigs.pde](angrypigs/angrypigs.pde) | Click or press Space to start or retry. Click birds to protect the pigs. M toggles sound. |
| [Harmonic](https://seasalim.github.io/processing/#harmonic) | [harmonic.pde](harmonic/harmonic.pde) | Hold and move to scatter the particles. |
| [Loupe](https://seasalim.github.io/processing/#loupe) | [loupe.pde](loupe/loupe.pde) | Move the lens to inspect the harbor at 4×. |
| [Circle](https://seasalim.github.io/processing/#circle) | [circle.pde](circle/circle.pde) | A static circle plotted point by point. |
| [Lights](https://seasalim.github.io/processing/#lights) | [lights.pde](lights/lights.pde) | Press and drag to draw a disk over the moving lights. |
| [Merge Sort](https://seasalim.github.io/processing/#mergesort) | [mergesort.pde](mergesort/mergesort.pde) | Click to replay the merge of two sorted lists. |
| [Buildings](https://seasalim.github.io/processing/#buildings) | [buildings.pde](buildings/buildings.pde) | Move horizontally to change the sky above the sine-wave skyline. |
| [Box2D Test](https://seasalim.github.io/processing/#box2dtest) | [box2dtest.pde](box2dtest/box2dtest.pde) | Click or press a key to drop the block again. |

## Restoration and credits

The dated source import preserves the 2015 Bitbucket code and sketch settings.
The old media is excluded from public history. Angry Pigs draws its characters
and synthesizes its sounds. Loupe uses a new AI-generated harbor illustration
and a circular mask drawn in code. Merge Sort still prints the original result
and now animates it on screen.

- The two desktop physics sketches use [JBox2D 2.2.1.1](https://central.sonatype.com/artifact/org.jbox2d/jbox2d-library/2.2.1.1) directly. Each includes the same [licensed library](JBOX2D-LICENSE.txt) in its `code/` folder so it can run independently.
- The gallery uses Canvas 2D, [Planck.js 1.5.1](https://github.com/piqnt/planck.js) ([MIT notice](docs/vendor/planck-LICENSE.txt)) and [DM Sans](https://github.com/googlefonts/dm-fonts) ([OFL notice](docs/vendor/dm-sans-LICENSE.txt)). All runtime assets are served locally.

## Verification

On Windows, pass the folder containing `Processing.exe` to PowerShell 7.
The script uses the bundled JDK and Java Mode compiler. It builds each sketch,
renders a PNG and checks physics, gameplay and merge results in an isolated
sketchbook under `.work/`. Use `-Sketch loupe` for a single sketch or
`-BuildOnly` to skip rendering and behavior tests.

```powershell
./scripts/verify.ps1 -Processing 'C:\path\to\Processing'
```

GitHub Pages serves [docs/](docs/) from `main`. To preview locally, run
`python -m http.server 8823 --bind 127.0.0.1 --directory docs` and open
[the local gallery](http://127.0.0.1:8823/). The site needs no build step.

For the optional Chromium checks, keep the preview running. In a second
terminal with Node.js installed, run the following from the repository root.

```sh
npm install --prefix .work --no-save --no-package-lock --ignore-scripts playwright-core@1.61.0 axe-core@4.11.1
node .work/node_modules/playwright-core/cli.js install chromium --only-shell
node scripts/gallery.cjs
```

To check a deployed site, pass its URL with a trailing slash. The optional
second argument selects the browser engine.

```sh
node .work/node_modules/playwright-core/cli.js install firefox webkit
node scripts/gallery.cjs https://seasalim.github.io/processing/ firefox
node scripts/gallery.cjs https://seasalim.github.io/processing/ webkit
```

See [AGENTS.md](AGENTS.md) and the [engineering notes](ENGINEERING.md) for
the project’s conventions.
