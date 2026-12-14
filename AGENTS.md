# Processing sketchbook

Keep these small experiments easy to open, read and play. Follow the
[engineering notes](ENGINEERING.md) for changes to code, assets and tests.

- Each top-level sketch runs by itself in Processing 4 Java Mode. Keep the
  folder and main `.pde` name identical. A fresh checkout must be enough.
- Preserve the original experiments and controls. Harmonic and Rain shared
  source in 2015, and Buildings and Nightfall were close variants. Keep all
  four entry points. Explain intentional changes in the README.
- `docs/` is the public GitHub Pages site. Keep it static, use paths relative
  to the project, and link each browser study to its Processing source.
- Keep original private media, local tools and captures out of Git. Check the
  provenance and notices for new assets. Never push an archive branch or a mirror.
- Before committing, run the relevant [checks](README.md#verification).
  Report what ran, visible behavior changes and anything left unverified.
- Use a single imperative line for each commit. Omit trailers and generated
  attribution. Keep unrelated changes separate.
