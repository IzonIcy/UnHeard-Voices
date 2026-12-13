# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Open Graph link preview image, generated from the dataset so the category legend reflects real counts.
- `CHANGELOG.md`, `CONTRIBUTING.md`, and `SECURITY.md`.

### Changed

- The code style in `AGENTS.md` is now enforced instead of just documented. ESLint
  checks indent, quotes and semicolons, `pnpm lint` covers `tests` and the root
  config files as well as `src`, husky runs it pre-commit, and `.editorconfig`
  states the convention for editors. Every JS file in the repo was brought into
  line; the reformat changes no behaviour.
- `vitest.config.js` was written in a different style to the rest of the repo.
- Added `biome.json`. The editor tooling formats `.js`/`.jsx`/`.json` with Biome,
  which had no project config and so ran on its defaults: tabs, double quotes and
  semicolons, which is where the drift above came from. It now matches the
  documented style. CSS and Markdown are excluded because Prettier owns those, and
  the two disagreed on line width.
- `src/styles/index.css` was indented with tabs while `timeline.css` used spaces, so
  Prettier considered it unformatted and would have rewritten it on any write. The
  built stylesheet is byte-identical before and after.
- `HistographyVisualization.jsx` was 1,491 lines and held the canvas painters, the
  view filtering, the interaction handlers, and the detail panel. It is now a
  59-line composition over `lib/drawing.js`, `lib/eventView.js`,
  `hooks/useCanvasInteraction.js`, and the filter, stage, and panel components. The
  rendered markup is byte-identical to the previous component.
- `scripts/generate_og_image.py` is removed. Nothing in the build read it, and it
  duplicated the palette with macOS-only font paths; the committed PNG stays.
- Dead CSS from earlier layouts is gone, and the two runtime fallback sets the
  schema test already rules out.

### Fixed

- The event metadata is keyed to the right events again. Expanding the dataset to 60 events renumbered the originals, so the first 22 entries described the wrong ones: event 1, the 1712 New York revolt, carried Nanny of the Maroons. Nine entries moved to their event's current id, 13 events got an entry for the first time, `treaty rights` became the real `treaty_rights` key, and the European Accessibility Act has its region. Three schema tests now guard the mapping.

- Escape now dismisses the event detail panel wherever focus is, not only when the canvas has it. The panel declares `aria-modal`, but Escape was bound to the canvas alone, so activating a related event (which re-renders the panel and drops focus to the body) left it stuck open. Covered by `tests/keyboardNav.test.jsx`.
- PNG export no longer bakes in the hover glow. The snapshot is taken after a redraw with the highlight cleared, so the image matches the event its filename claims.

- `js-yaml` was held at 4.3.1 by eslint's dependency tree, below the 4.3.2 that fixes GHSA-2883-xcg3-v3hh (high severity, unbounded CPU use parsing merge sources). Pinned through a pnpm override.

- On narrow screens the insights panel and legend were absolutely positioned over the canvas, hiding most of the constellation and swallowing taps meant for the nodes. The stage now lays its parts out in normal flow, and the visualization leads the filter rail instead of sitting ~1100px below the fold. Guarded by `tests/mobileLayout.test.js`.
- The PNG export button shared the top-right corner with the insights panel and covered the Leading Category card.

- Canvas backing store is sized from the laid-out CSS box multiplied by `devicePixelRatio` instead of a hardcoded 1200x600, and all hit-testing geometry stays in CSS pixels. The visualization is no longer a blurry upscale on retina displays and nodes keep the same physical size across devices. Covered by `tests/canvasDpr.test.jsx`.
- Interaction fixes: the pointer throttle keeps only the newest coordinates instead of dropping them, and its pending frame is cancelled on leave and unmount so a queued frame can no longer re-arm the hover after the pointer is gone, tooltips are clamped against the real box size in both directions so a node in the bottom-right corner no longer pushes the tooltip off screen, and the first `ArrowRight` with nothing hovered now lands on the first event instead of skipping it. `Enter` with no highlight opens the first event rather than an unseen selection. Covered by `tests/interaction.test.js` and `tests/keyboardNav.test.jsx`.
- Constellation node positions are derived from event identity rather than the current filter, so hiding a category no longer reshuffles the graph. Layout slots are deterministic per id. Covered by `tests/starLayout.test.js`.
