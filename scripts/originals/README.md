# How Original runs in the browser

The player runs the 2015 sketch logic. [build.ps1](build.ps1) extracts each
top-level sketch from the
[code-only import](https://github.com/seasalim/processing/tree/89f2e1650df57c17fecf9a7405cc1bba7da00c1f)
into a temporary directory. [Preprocess.java](Preprocess.java) runs Processing’s
Java Mode preprocessor and removes imports for the replaced media and BoxWrap2D
APIs. TeaVM 0.17.1 compiles the result with the adapters and libraries into
[originals.js](../../docs/vendor/originals.js). The site loads that module on
demand. No compiler or remote service is involved during playback.

- [Sketchbook.java](java/Sketchbook.java) connects the original callbacks to
  [the player](../../docs/originals/player.js). Each sketch keeps its own
  resolution, fixed time step and input state.
- [processing.core](java/processing/core/) supplies the drawing calls these
  sketches use. The [Canvas surface](../../docs/originals/surface.js) preserves
  the bitmap between frames, including Rain’s accumulating trails.
  It shows Merge Sort’s console result and skips repetitive diagnostic logging.
- The original game runs the Fisica and JBox2D JARs shipped in
  [angrypigs/code/](../../angrypigs/code/). Contact events use Fisica’s listener
  API. The pointer and keyboard callbacks retain the 2015 rules. Touch adds
  tap-to-restart and lets the reticle register contact before a shot.
- [Physics.java](../../box2dtest/Physics.java) handles the legacy BoxWrap2D
  calls on both desktop and web. The rectangle uses a 10-pixel-per-meter
  scale, a fixed 1/60 second step and a ten-pixel border.
- [art.js](../../docs/originals/art.js) draws replacement sprites and the
  circular mask. The old filenames are lookup keys. With the local preview
  and Chromium tools from the [verification guide](../../README.md#verification),
  run `node scripts/originals/art.cjs` to export fresh sprites to the desktop game.

## Rebuilding

Only rebuild after changing the browser adapters or the linked Java libraries.
Use a full clone with the 2015 commit, Processing 4.5.8 for Windows, PowerShell 7,
and Maven 3.9.16 on PATH. The first run downloads build dependencies into
`.work/m2`. The JDK comes from Processing. From the repository root run

```powershell
./scripts/originals/build.ps1 -Processing 'C:\path\to\Processing'
./scripts/originals/build.ps1 -Processing 'C:\path\to\Processing' -Check
```

`-Check` compares a fresh build with the checked-in module. You can use
`-Maven 'C:\path\to\mvn.cmd'` to select a local Maven installation.
Run the [desktop and gallery checks](../../README.md#verification) before
publishing. The [reference frames](../../docs/processing/) come from
`scripts/verify.ps1` under `.work/check-…/Original/`. Review a changed frame
against its desktop source before replacing a reference.

## Replacing Fisica

Fisica is © 2009–2010 Ricard Marxer and is distributed under the
[LGPL v3](../../docs/vendor/fisica-LGPL.txt) or later. See also the
[GPL v3](../../docs/vendor/fisica-GPL.txt) and the [complete Fisica source](../../docs/vendor/fisica-source.zip).
The original archive from [the author](https://www.ricardmarxer.com/fisica/)
identifies the library as version 15 in `library.properties`. The JBox2D
2.0.1 b250 JAR contains its own Java source and [notice](../../docs/vendor/jbox2d-2.0.1.txt).

To modify the library and relink the player, extract the source to a new
working folder. Edit the files under `src/fisica/` as needed.

```powershell
$resources = 'C:\path\to\Processing\app\resources'
$work = New-Item -ItemType Directory -Path ".work/fisica-$([guid]::NewGuid())"
Expand-Archive docs/vendor/fisica-source.zip -DestinationPath $work
```

Compile the library and point the build at the replacement JAR.

```powershell
$classes = New-Item -ItemType Directory -Path "$work/classes"
$files = (Get-ChildItem "$work/src/fisica/*.java").FullName
$cp = "$resources/core/library/*;angrypigs/code/JBox2D-2.0.1-b250-Library.jar"
& "$resources/jdk/bin/javac.exe" -encoding UTF-8 -sourcepath "$work/src" -cp $cp -d $classes $files
& "$resources/jdk/bin/jar.exe" cf "$work/fisica.jar" -C $classes .
./scripts/originals/build.ps1 -Processing "$resources/../.." -Fisica "$work/fisica.jar"
```

For the desktop game, replace `angrypigs/code/fisica.jar` in your working
copy and reopen the sketch. For a browser build in a separate location, add
`-Output "$work/originals.js"` and put the resulting file in your copy of
`docs/vendor/`. See the [gallery credits](../../docs/credits.html) for other
sources and notices.
