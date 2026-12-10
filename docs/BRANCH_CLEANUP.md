# Repository branch cleanup

## Initial inventory

At the initial 2026-12-10 inventory, before PR #106 merged and PR #107 opened, there were 108 branch refs: `main`, `gh-pages`, and 106 pull-request head branches. Of those PRs, 101 were merged, three were closed without merging, and two were open (#56 and #106).

PR #106 was merged after its full validation suite passed. A concurrent follow-up, PR #107, was then opened on the same branch name with a separate header-alignment change. It remains open pending the owner's decision on whether the name/contact block should align with the main text column or span the full paper width.

PR #56 was subsequently closed without merging. Its branch, `fix/cv-print-wysiwyg-physical-sheets`, contains a separate 21-commit, seven-file WYSIWYG print implementation that has not been reconciled with the current `main`. Preserve it for later review; do not merge or delete it as part of this cleanup.

## Reviewed superseded branches

- **PR #14** — `feat/smoothness-integrated-trend-distances-draft`. Its page is superseded by the current public page. The older mathematical draft, synthetic SVG, and handoff are preserved under `docs/archive/` and `assets/img/portfolio/smoothness-integrated-trend-distances-pr14.svg`.
- **PR #29** — `feat/research-discoverability-and-agent-index`. Its research-index, AI-discovery, catalog, and validation work is superseded by the newer files already in `main`.
- **PR #78** — `feat/handwritten-trend-pdf-previews`. Its handwritten-notes page is superseded by the current page; the preview generator and image assets are already present in `main`.

## Orphaned deployment branch

The first cleanup pass left `fix/web_deploy`, which has no associated pull request and no common Git ancestor with `main`. It contains a single 2026-02-24 commit (`7cf2779bb26583b0f79ce48378c16d03777baea5`) adding a Sphinx-oriented `requirements.txt`. The dependency list is archived at `docs/archive/requirements-fix-web-deploy.txt`. The original commit is also retained on the intentional archival ref `archive/fix-web-deploy-legacy`; the working branch `fix/web_deploy` was pruned.

## Cleanup mechanism and final inventory

`.github/workflows/prune-merged-pr-branches.yml` removes branch refs associated with merged pull requests and the explicitly reviewed superseded branches: PR #14, #29, #78, and the orphaned `fix/web_deploy`. It preserves:

- `main` and `gh-pages`;
- every branch referenced by an open pull request, including PR #107;
- the closed-unmerged PR #56 branch, because it is deliberately not in the deletion allowlist.

The workflow fetches the open and closed PR inventories before deleting anything; an API failure stops the job. It is path-filtered to run when its own file or this inventory document changes on `main`, and can also be run manually with `workflow_dispatch`. Already-absent or protected refs are reported and skipped.

After the final cleanup pass, the expected branch inventory is `main`, `gh-pages`, `archive/fix-web-deploy-legacy` (intentional archive), `fix/cv-print-wysiwyg-physical-sheets` (PR #56 legacy work), and `fix/europass-minimal-header-and-graduation` (open PR #107).
