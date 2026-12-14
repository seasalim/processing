# Processing Sketchbook

[![A ribbon of light from Harmonic. Play the sketchbook in your browser.](docs/art/cover.png)](https://seasalim.github.io/processing/#harmonic/compare)

**[Open the gallery](https://seasalim.github.io/processing/)** · [Compare Harmonic](https://seasalim.github.io/processing/#harmonic/compare) · [Download all 22 Processing sketches](https://github.com/seasalim/processing/archive/refs/heads/main.zip)

Salim Alam’s eleven Processing experiments from 2015, each paired with a new
interpretation. Select **Original** to play the 2015 code, **Reimagined** to try
the new design, or **Compare** to play both with one pointer. On a phone the
panes stack. Pause, restart and full screen apply to both panes.

Try [the original Nightfall](https://seasalim.github.io/processing/#nightfall/original)
or [the new Loupe](https://seasalim.github.io/processing/#loupe).
Share the address bar link to open the same sketch and view. With a canvas
focused, use the arrow keys to move, Enter to click and Escape to close.

## Where the code lives

- The [2015 import](https://github.com/seasalim/processing/tree/89f2e1650df57c17fecf9a7405cc1bba7da00c1f) supplies the browser originals. The top-level folders contain their Processing 4 restorations.
- [reimagined/](reimagined/) holds the new Processing sketches. Their JavaScript counterparts live in [docs/sketches/](docs/sketches/).
- The gallery links each edition to its own code. [How Original runs in the browser](scripts/originals/README.md) describes the compiler, Canvas adapter and physics libraries.

| Play both | Original · Processing 4 | Reimagined · Processing 4 and web | Try this |
| --- | --- | --- | --- |
| [Nightfall](https://seasalim.github.io/processing/#nightfall/compare) | [.pde](nightfall/nightfall.pde) | [.pde](reimagined/nightfall/nightfall.pde) · [.js](docs/sketches/city.js#L61) | Move across either sky to turn day into night. |
| [SMPTE](https://seasalim.github.io/processing/#smpte/compare) | [.pde](smpte/smpte.pde) | [.pde](reimagined/smpte/smpte.pde) · [.js](docs/sketches/studies.js#L21) | Hold to freeze the countdown. |
| [Rain](https://seasalim.github.io/processing/#rain/compare) | [.pde](rain/rain.pde) | [.pde](reimagined/rain/rain.pde) · [.js](docs/sketches/particles.js#L110) | Drag to steer the falling drops. |
| [Angry Pigs](https://seasalim.github.io/processing/#angrypigs/compare) | [.pde](angrypigs/angrypigs.pde) | [.pde](reimagined/angrypigs/angrypigs.pde) · [.js](docs/sketches/physics.js#L203) | Click birds to protect the pigs. Press Space after game over. |
| [Harmonic](https://seasalim.github.io/processing/#harmonic/compare) | [.pde](harmonic/harmonic.pde) | [.pde](reimagined/harmonic/harmonic.pde) · [.js](docs/sketches/particles.js#L14) | Drag to scatter drops and twist the ribbons of light. |
| [Loupe](https://seasalim.github.io/processing/#loupe/compare) | [.pde](loupe/loupe.pde) | [.pde](reimagined/loupe/loupe.pde) · [.js](docs/sketches/studies.js#L186) | Move the 4× lens around the harbor. |
| [Circle](https://seasalim.github.io/processing/#circle/compare) | [.pde](circle/circle.pde) | [.pde](reimagined/circle/circle.pde) · [.js](docs/sketches/particles.js#L150) | The original is still. Move to change the new rings. |
| [Lights](https://seasalim.github.io/processing/#lights/compare) | [.pde](lights/lights.pde) | [.pde](reimagined/lights/lights.pde) · [.js](docs/sketches/studies.js#L80) | Drag a disk among ten pulsing lights. |
| [Merge Sort](https://seasalim.github.io/processing/#mergesort/compare) | [.pde](mergesort/mergesort.pde) | [.pde](reimagined/mergesort/mergesort.pde) · [.js](docs/sketches/studies.js#L129) | Compare the 2015 console output with the animated merge. |
| [Buildings](https://seasalim.github.io/processing/#buildings/compare) | [.pde](buildings/buildings.pde) | [.pde](reimagined/buildings/buildings.pde) · [.js](docs/sketches/city.js#L138) | Move horizontally for dusk, vertically for the new skyline’s height. |
| [Box2D Test](https://seasalim.github.io/processing/#box2dtest/compare) | [.pde](box2dtest/box2dtest.pde) | [.pde](reimagined/box2dtest/box2dtest.pde) · [.js](docs/sketches/physics.js#L15) | Reset with a key. Click to place a new block in the redesign. |

## Run in Processing

1. Install [Processing](https://processing.org/download/) and select Java Mode.
   Both sets have been tested with [Processing 4.5.8](https://github.com/processing/processing4/releases/tag/processing-1436-4.5.8) on Windows.
2. Clone this repository or extract the download. Keep each sketch’s folder intact.
3. Open [harmonic/harmonic.pde](harmonic/harmonic.pde) or
   [reimagined/harmonic/harmonic.pde](reimagined/harmonic/harmonic.pde) and
   press **Run**. The required libraries and media are included.

## What changed since 2015

[Harmonic](https://github.com/seasalim/processing/blob/89f2e1650df57c17fecf9a7405cc1bba7da00c1f/harmonic/harmonic.pde)
and [Rain](https://github.com/seasalim/processing/blob/89f2e1650df57c17fecf9a7405cc1bba7da00c1f/rain/rain.pde)
were byte-for-byte identical in the Bitbucket import. Both originals still draw
1,000 blue drops and a rotating grid. The new Harmonic explores the sine term
in their motion. Buildings and Nightfall shared a skyline at 20 and 30 frames
per second. Each now has its own redesign.

- **Angry Pigs** starts immediately in Original. Eleven hits advance the wave.
  The redesign adds a start screen and changes the launch paths. Browser audio
  starts muted. Compare plays the original sound effects. Press M in Processing
  to toggle sound.
- **Loupe** magnifies a 50-pixel sample of the displayed picture. The redesign
  looks into the full-resolution image. Both use the same new harbor illustration.
- **Merge Sort** originally left the window blank and printed six numbers in
  the console. The gallery shows that output below the drawing area. The new
  edition moves each value into place.
- **Box2D Test** uses a small [BoxWrap2D adapter](box2dtest/Physics.java) for the
  original rectangle, gravity, border and debug colors. The redesign adds spin
  and lets you choose a starting point.

The public history excludes the original media. Fresh pixel art, synthesized
sounds, a system font and an AI-generated harbor replace it. The browser runs
the original sketch logic at the archived dimensions and frame rates. Font
metrics, edge smoothing and floating-point physics can differ from desktop
Processing. See [credits and licenses](https://seasalim.github.io/processing/credits.html).

## Verification

On Windows, use PowerShell 7 and the folder containing `Processing.exe`.
The script builds and renders both editions, then checks controls, physics,
scoring and merge results in an isolated sketchbook under `.work/`.

```powershell
./scripts/verify.ps1 -Processing 'C:\path\to\Processing'
```

Use `-Edition Original` or `-Edition Reimagined` for one set, `-Sketch loupe`
for one experiment, or `-BuildOnly` to skip rendering and behavior checks.

GitHub Pages serves [docs/](docs/) from `main`. To preview the static site, run
`python -m http.server 8823 --bind 127.0.0.1 --directory docs` and open
[the local gallery](http://127.0.0.1:8823/). No build is needed.

For optional browser checks, leave the preview running and use a second
terminal with Node.js installed.

```sh
npm install --prefix .work --no-save --no-package-lock --ignore-scripts playwright-core@1.61.0 axe-core@4.11.1
node .work/node_modules/playwright-core/cli.js install chromium --only-shell
node scripts/gallery.cjs
node scripts/originals/parity.cjs
```

Both scripts accept a URL with a trailing slash and a browser engine.
The first checks interactions, navigation, links and accessibility.
The second compares seeded browser draws with Processing 4 reference frames.

```sh
node .work/node_modules/playwright-core/cli.js install firefox webkit
node scripts/gallery.cjs https://seasalim.github.io/processing/ firefox
node scripts/originals/parity.cjs https://seasalim.github.io/processing/ webkit
```

See [AGENTS.md](AGENTS.md) and the [engineering notes](ENGINEERING.md) for
the project’s conventions.
