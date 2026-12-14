# Processing sketchbook

Keep these small experiments easy to open, read and play. Follow the
[engineering notes](ENGINEERING.md) for changes to code, assets and tests.

- Each top-level sketch is the Processing 4 restoration. Its new edition is
  in `reimagined/<name>/`. Both run alone in Java Mode from a fresh checkout.
  Keep the folder and main `.pde` name identical.
- Preserve the original experiments and controls. Harmonic and Rain shared
  source in 2015, and Buildings and Nightfall were close variants. Keep all
  four entry points. Explain intentional changes in the README.
- `docs/` is the public GitHub Pages site. Keep it static. Use relative paths
  and keep each player link pointed at the code for the visible edition.
- The original browser module is compiled from the 2015 import. Follow the
  [build notes](scripts/originals/README.md) for adapter and library changes.
  Keep new designs in `docs/sketches/` and `reimagined/`.
- Keep original private media, local tools and captures out of Git. Check the
  provenance and notices for new assets. Never push an archive branch or a mirror.
- Before committing, run the relevant [checks](README.md#verification).
  Report what ran, visible behavior changes and anything left unverified.
- Use a single imperative line for each commit. Omit trailers and generated
  attribution. Keep unrelated changes separate.
