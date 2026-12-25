# CI/CD policy

The public CV and papers are editorial data, not frozen test fixtures. Current
`_data/cv.yml` and paper front matter are authoritative. Tests must not require
particular wording, dates, venues, DOI IDs, paper counts, or optional locations.
Never restore deleted content merely to pass a test.

## Automatic: Deploy site

Every PR targeting main or master and every push to those branches gets one
production Jekyll build, source/discoverability checks, and structural checks
of the generated site. Only a successful run on main publishes to gh-pages.
Manual dispatch on another branch validates without publishing. Ruby/Bundler,
npm and pip dependency caches are retained; obsolete PR runs are cancelled
and production runs are serialized without cancelling an active publish.

The fast gate verifies renderability, canonical profile identity consistency,
catalog/CV agreement, paper archive grouping/visibility derived from source,
local page and asset existence, and byte-for-byte preservation of local PDFs
relative to the current committed source (no fixed PDF hashes or record counts).
It does not make factual claims about publication status or validate typography.

Run locally in the repository (or equivalent Docker environment):

```bash
npm ci
python -m pip install nbconvert pyyaml
JEKYLL_ENV=production bundle exec jekyll build
node scripts/validate-research-index.mjs
python -m unittest discover -s test -p 'test_site_structure.py'
python scripts/verify-site-structure.py
```

The previous Node archive/profile commands remain compatibility wrappers
around the Python validator. Use PYTHON to override python3 if needed.

## Manual: targeted regression diagnostics

In Actions, choose the workflow and **Run workflow**, selecting the candidate
branch. CV template browser checks, Visual regression checks, Integration
tests, Upgrade contract checks, Prettier, Axe accessibility testing and
Lighthouse Badger are opt-in. Run relevant browser/visual checks for layout,
print, JavaScript or theme changes. The legacy style-contract diagnostic
(`npm run lint:style-contract`) and some manual browser tests still contain
historical editorial snapshots; review failures against current author data,
not the reverse. The legacy style diagnostic is no longer a prerequisite
for exercising integration tests. No test results are falsely marked as passing.

## Weekly maintenance

External links (Monday 06:23 UTC), generated-site offline links (Monday 06:48
UTC), and CodeQL (Wednesday 04:45 UTC) run weekly and on manual request.
Network failures and upstream rate limits do not block deployment. Review and
fix failures in the Actions tab. Existing citations, branch pruning, and
upstream theme maintenance are otherwise unchanged.

If repository branch protection requires a check that is now manual, the
repository administrator must update required checks to retain the Deploy
site validation job only (and any independently required policy checks).
Do not disable branch protection wholesale. A successful PR build is not
a live deployment; after authorized merge inspect the subsequent main run
and the served site.

## Handoff

PR #119 attempted to fix deployment by restoring two CV fields and updating
a fixed DOI count. It was already merged before this CI refactor began.
This refactor preserves the main branch CV as provided and supersedes that
approach: future legitimate content changes must not require test edits.
