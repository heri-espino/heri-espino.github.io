# CV Short Description Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a customizable short-CV mode that keeps Professional Experience descriptions visible and lets users select other entries whose descriptions remain visible.

**Architecture:** Keep all CV data in `_data/cv.yml`. Add panel controls in the existing CV renderer, tag rendered entries with stable section/record identifiers, and let `assets/js/cv-customize.js` apply a shared visibility state to reading, paper-preview, and print clones. Persist only the mode and selected description IDs in browser `localStorage`.

**Tech Stack:** Jekyll/Liquid, vanilla JavaScript, existing CV CSS, Playwright interaction tests, Node style-contract checks.

**Spec:** `docs/superpowers/specs/cv-short-descriptions.md`

## Global Constraints

- The existing full CV remains the default.
- Professional Experience descriptions remain visible in Short CV mode.
- CV YAML and factual content must not be modified for this feature.
- The existing entry-inclusion picker remains independent from description visibility.
- Reading view, paper preview, and browser printing must share the same visibility state.
- Reset must restore the full CV and clear description overrides.
- No-JavaScript rendering remains readable and complete.
- Page-margin presets must use LaTeX 10 mm, Standard 13 mm, Narrow 8 mm, and Wide 19 mm.
- Academic Europass Minimal's default horizontal offset is -8 mm; text-column position remains 20%.

## Review Focus

- Short mode with no selected entries: non-work descriptions hide, work descriptions remain.
- Selecting and deselecting one non-work entry: only that entry's description changes.
- Switching to paper preview and print: visibility remains consistent.
- Reloading the page: browser-local mode and selected entries restore.
- Reset and no-JavaScript fallback: full descriptions return and source HTML remains complete.

### Task 1: Add failing interaction and contract coverage

**Files:**

- Modify: `test/visual/interactions.spec.js`
- Modify: `test/style_contract.js`

- [ ] Add a focused interaction test for the Short CV toggle, description picker selection, reload persistence, paper preview, and Reset.
- [ ] Add static contracts for the new control IDs, storage keys, entry data attributes, and Professional Experience exception.
- [ ] Run the focused test and style contract; confirm failure is caused by the missing feature.

### Task 2: Add renderer controls and entry metadata

**Files:**

- Modify: `_includes/cv/render.liquid`

- [ ] Add the Short CV toggle and a collapsed description-selection control inside `#cv-settings-panel`, near the existing content controls.
- [ ] Give each rendered record a stable section/entry identifier and mark whether it belongs to Professional Experience.
- [ ] Keep all descriptions in the source HTML so no-JavaScript rendering remains complete.

### Task 3: Implement shared description visibility state

**Files:**

- Modify: `assets/js/cv-customize.js`
- Modify: `_sass/_cv.scss` only if a visibility/control style is required.

- [ ] Add browser-local mode and selected-description storage keys.
- [ ] Populate the description picker from rendered entries that contain highlights, excluding Professional Experience.
- [ ] Apply visibility to source entries and ensure cloned paper/print entries inherit it.
- [ ] Make Professional Experience always visible in Short CV mode.
- [ ] Restore saved state on load and clear it on Reset without changing inclusion state.

### Task 4: Align printable defaults

**Files:**

- Modify: `_includes/cv/render.liquid`
- Modify: `assets/js/cv-customize.js`
- Modify: `test/visual/interactions.spec.js`
- Modify: `test/style_contract.js`

- [ ] Keep LaTeX (10 mm) selected by default and map all four margin presets to their displayed physical values.
- [ ] Set the Academic Europass Minimal horizontal offset default and reset value to -8 mm while preserving browser overrides.
- [ ] Keep the text-column position default at 20%.
- [ ] Add assertions for the margin values, -8 mm default, persistence, and reset behavior.

### Task 5: Verify and hand off

**Files:**

- No new files.

- [ ] Run Jekyll build, Prettier, style contract, `git diff --check`, and the focused browser test if browser binaries are available.
- [ ] Verify the live `/cv/` control and the rendered short-mode behavior.
- [ ] Report unrelated pre-existing worktree failures without modifying them.
