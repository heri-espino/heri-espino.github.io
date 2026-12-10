# Repository branch cleanup

## Inventory and decision

At initial inventory on 2026-12-10, before PR #106 merged and PR #107 opened, there were 108 branch refs: `main`, `gh-pages`, and 106 pull-request head branches. Of those pull requests, 101 were merged, three were closed without merging, and two were open (#56 and #106).

PR #106 was merged after its full validation suite passed. A concurrent follow-up, PR #107, was then opened on the same branch name with a separate header-alignment change. It remains open pending the owner's decision on whether the name/contact block should align with the main text column or span the full paper width. The cleanup preserves it.

PR #56 remains open and is intentionally preserved; it is an older print-workflow proposal and is not part of the current CV implementation.

The three closed, unmerged branches were reviewed individually:

- **PR #14** — `feat/smoothness-integrated-trend-distances-draft`. Its page is superseded by the current public page, but the older mathematical draft, synthetic SVG, and handoff contained historical material. These are preserved under `docs/archive/` and `assets/img/portfolio/smoothness-integrated-trend-distances-pr14.svg`.
- **PR #29** — `feat/research-discoverability-and-agent-index`. Its research-index, AI-discovery, catalog, and validation work is superseded by the newer files already in `main`.
- **PR #78** — `feat/handwritten-trend-pdf-previews`. Its handwritten-notes page is superseded by the current page; the preview generator and image assets are already present in `main`.

## Cleanup mechanism

`.github/workflows/prune-merged-pr-branches.yml` removes branch refs associated with merged pull requests and the three explicitly reviewed superseded branches above. It preserves:

- `main` and `gh-pages`;
- every branch that is still referenced by an open pull request, including PR #56.

The workflow is path-filtered to run when its own file is added or updated on `main`, and can also be run manually with `workflow_dispatch`. It is idempotent: already-absent or protected refs are reported and skipped rather than stopping the cleanup.

After the cleanup, the expected branch inventory is `main`, `gh-pages`, and the open PR #56 and #107 branches. Future merged PR branches can be pruned by manually dispatching the same workflow.
