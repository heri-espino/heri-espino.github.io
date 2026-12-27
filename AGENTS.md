# Agent Guide: Heriberto Espino Montelongo Portfolio

This repository is a personalized academic portfolio built on the pluginized al-folio v1 starter. It is not a stock al-folio demo. Preserve the portfolio's content, visual language, privacy boundaries, and local overrides.

## Public Research and AI Discoverability

- The expanded public academic identity has a dedicated source at `_data/profile.yml` and a human-readable page at `/about-me/` (`_pages/profile.md`). Keep the biography and name variant synchronized across the homepage, ProfilePage JSON-LD, llms.txt and the JSON catalog via that shared data file. CV dates, positions and degree completion still come from `_data/cv.yml`; manuscript status, coauthors and conclusions still come from each paper's front matter. Preserve these precedence rules.
- `/about-me/` is intentionally linked from the homepage and research index without changing the fixed site navigation. It must remain a real HTML page for humans and crawlers; `llms.txt` alone does not guarantee indexing. For details and indexing steps see `docs/AI_DISCOVERABILITY.md`.

- **First stop for research facts:** `_pages/papers/` and `_data/cv.yml`. The generated `/research-index/`, `/research-catalog.json`, and `/llms.txt` read from those records; do not manually duplicate manuscript statuses in multiple discovery pages.
- Read `docs/AI_DISCOVERABILITY.md` before edits affecting research descriptions, Schema.org, SEO, crawlers, or academic profiles.
- **Distinguish Under Review, Under Revision, Working Draft, Research Lecture, Research Tutorial, Accepted, and Published.** Never infer acceptance, DOI, or journal publication from a manuscript PDF template, a journal name, or a search snippet.
- Updated on 2026-10-29 by explicit owner instruction to use the latest source: the Stepping–Stone CV record now follows `_pages/papers/stepping-stone.md` (**Under Revision**). Other manuscript statuses are unchanged; a separate BibTeX source may still need reconciliation.
- Published authored technical articles (e.g. AbaQuant) are **not** journal publications and must remain in their separate category. New public research records must have title, status, honest summary, verified author information (or preserved anonymity), canonical detail URL, and only genuine public resource URLs. The JSON catalog and research index are generated at build time.
- Execute `node scripts/validate-research-index.mjs` and the full Jekyll build. Validate generated JSON-LD, `research-catalog.json`, and sitemap before publication.

## Current CI/CD policy (supersedes historical test instructions below)

- Read [docs/CI_CD.md](docs/CI_CD.md). The deployment gate validates source-derived structure and generated artifacts, not exact editorial wording, dates, venues, optional fields, or record counts.
- Do not edit CV or paper content to satisfy legacy style/browser snapshot assertions. Run the manual diagnostics when relevant to changes in layout or behavior; historical content assertions are not authoritative over current owner data.
- Every PR validates a production build; only an authorized merge/push to main can publish. Verify the main deployment separately before claiming the site is live.

## Read First

- Read this file before changing the site.
- Read `.github/copilot-instructions.md` and `docs/BOUNDARIES.md` before changing theme/runtime architecture.
- On this workstation, also read `.codex-local/MACHINE_RUNBOOK.md` if it exists. That file is intentionally untracked.
- Use `.agents/skills/al-folio-v1-migration/SKILL.md` for future upstream migrations.

## Safety and Git

- The canonical working branch is currently `main`. Confirm with `git branch --show-current` before editing.
- Do not modify another branch, push, deploy, rewrite history, or discard user changes unless explicitly requested.
- Inspect `git status --short` before and after work. Existing changes belong to the user.
- Never stage or publish `.codex-reference/`, `.codex-preview/`, `.codex-local/`, `Neue-Haas-Grotesk-Font/`, `node_modules/`, or Windows `Zone.Identifier` files.
- `.codex-reference/` contains private source material, including the real CV. It may be read only when the user requests factual extraction. Never expose its files, contents wholesale, or local paths.
- Before a commit involving private reference work, run:

```bash
git check-ignore -v .codex-reference/cv/Heriberto_Espino_Montelongo.pdf
git status --short --ignored .codex-reference
git diff --cached --name-only
```

## Public Identity and Content Rules

- Name: Heriberto Espino Montelongo.
- Canonical GitHub identity: `https://github.com/heri-espino`.
- Canonical portfolio URL: `https://heri-espino.github.io`.
- Canonical LinkedIn identity: `https://www.linkedin.com/in/heri-espino/`.
- `_data/socials.yml` is the source of truth for public email and social usernames. Prefer its Liquid values over duplicated strings.
- Do not invent or reinterpret accomplishments, collaborators, institutions, dates, titles, awards, metrics, links, or project claims.
- Preserve public PDF paths and factual wording unless the user explicitly supplies a correction.
- Do not reintroduce al-folio demo people, publications, awards, jobs, social links, or placeholder content.

## Current Navigation and Routes

The persistent navigation is defined explicitly in `_includes/header.liquid`:

- Home: `/`
- Papers: `/papers/`
- Projects: `/projects/`
- Notes: `/notes/`
- Contact: `/contact/`

Additional archive routes linked from the homepage are:

- Academic Projects: `/academic-projects/`
- Posters & Presentations: `/presentations/`

Do not rename routes or navigation labels without an explicit request.

## CV State and Print Workflow

- For the La Catarina AbaQuant technical article, the publisher's first-listed author is Heriberto Espino Montelongo; the CV role is `First Author · Published Technical Article` (not a peer-reviewed journal paper, not sole authorship). Preserve Owen Paredes Conde as coauthor in article metadata.
- CV semibold description emphasis should cover a complete label before the colon (e.g. `Stochastic geometry:`) at most once across the source, and should not repeat `PyTorch:` emphasis or highlight scattered software terms throughout technical skills. See `docs/CV_HANDOFF.md`.

- The public CV is enabled at `/cv/`, linked from the homepage and top navigation.
- The structured, public source of truth is `_data/cv.yml`. Keep claims, dates, institutions, and links backed by evidence; edit the data before editing output markup.
- `_includes/cv/render.liquid` renders the page, `assets/js/cv-customize.js` handles chronological sorting, section selection, and print controls, and `_sass/_cv.scss` contains page-scoped styles.
- Available printable designs are **Personal · navy**, **Harvard-inspired · classic** (not official), **Europass-inspired · European CV**, **Europass Minimal · academic**, **Modern minimal**, **Research editorial**, and **Compact professional**, all one column. Both Europass-inspired designs are independent academic styles, not official EU-issued templates. Changing fonts, accent colors, paper size, spacing, margins, content visibility, print entry inclusion, live preview mode, and included sections must not alter the underlying CV data. Titles should link to sourced resource URLs, and institution/employer links require verified YAML values.
- Institution/organization marks on the CV are defined in `_data/cv_organization_logos.yml`; reuse `_data/credential_issuers.yml` where possible. Load logos only from documented organization sources and retain the generic accessible-name-preserving pictogram fallback when an asset is missing or blocked. The **Show icons** toggle hides both. Never invent a third-party logo.
- The on-screen preview assembles numbered A4/Letter sheets from visible records; the original `#cv-document` remains the only printable source. The browser Print / Save as PDF dialog controls final pagination. A right-anchored name-header settings toggle opens a floating panel with a sticky print/export button; no persistent gutter is reserved. Keep all records readable without JavaScript.
- **Academic Europass Minimal:** STIX Two Text is the default Google Font for this template; explicit font selections remain available. The name, contact links, and justified research paragraph share the exact left edge of the main entry-text column, to the right of the date/location gutter, in reading, A4/Letter preview, and native print. Dates and locations are right-aligned within the left gutter. The date-offset slider fine-tunes the shared date/text boundary; a separate **Text column position** slider (15–32%, default 20%) changes the common boundary between metadata and main content in paper preview and native print. Physical page margins follow the Page margins preset. Both controls are browser-local and resettable. The public CV header retains email, LinkedIn, GitHub, ORCID and Portfolio only; Google Scholar, ResearchGate and SSRN remain in shared public identity metadata and discovery pages, not the CV header. The optional Phone number field in Customize CV may add temporary plain text to the current browser view and its print clones; keep it blank on load and reset, never persist it or add it to public source data.
- As of 2026-11-09, all CV sections are native open-by-default disclosures. The right-anchored settings panel includes section include/exclude checkboxes plus drag and accessible Up/Down section reordering. Reorder persists only in browser `localStorage` (`cv-section-order-v3`), with Reset restoring YAML order. Original order and Europass order buttons select explicit presets independently of the visual template; the original YAML order is the default. Paper preview and printing always contain selected entries even when their reading-view sections are collapsed. The owner now specifies **Data Science: Dec 2022 — Dec 2026** and **Actuarial Science: Aug 2021 — May 2025**, without an expected qualifier; `_data/cv.yml` is canonical. Migrate only the former saved default date and retain other manually edited dates.
- The LaTeX source and original PDF may contain private contact details and remain outside this public repository. Do not check in the uploaded source or private PDF merely to provide a downloadable CV.
- The uploaded XeLaTeX variant uses Helvetica Neue when available and a portable font fallback otherwise; inspect every compiled page and logs after changes.
- See `docs/CV_HANDOFF.md` for usage, validation, and the remaining fact-check checklist.

## Homepage Composition

The homepage is `_pages/about.md`. It is a curated overview with at most two visible cards per category and full archive links.

Current content sections are Papers, Projects, Academic Projects, Posters & Presentations, Notes, and Contact. The reusable selected-items pattern lives in `_includes/portfolio/section.liquid`; Contact is deliberately separate.

Only use “Selected” when more records exist than are shown. Sections with additional records show a blurred partial row of at most two more cards; each blurred card links directly to the section archive. Keep the top archive link, linked heading, teaser, and lower archive CTA consistent. Academic Projects also links to LinkedIn for certifications and awards.

Project placement is explicit through `portfolio_section`: use `projects` for the three primary research/software projects, `academic-projects` for course projects, and `presentations` for posters or presentations. Archive and homepage ordering comes from `importance` within each section.

## Content Model

- Papers are Markdown pages under `_pages/papers/` with `portfolio_type: paper`.
- Notes are Markdown pages under `_pages/notes/` with `portfolio_type: note`.
- Software, applied, course, and presentation records are in `_projects/`.
- Ordering is controlled by numeric `importance`.
- `label`, `status`, `card_kind`, and optional `presentation_type` control classification.
- `image` is the curated card thumbnail.
- `detail_image` is the detail-page preview and should show the PDF's complete first page in its natural orientation when a PDF exists.
- `pdf`, `secondary_pdf`, `github`, and `external_url` control detail-page actions.
- Public PDFs live under `papers/`, `projects/`, `notes/`, or `academic-projects/`. Never substitute a private source PDF.

The card and detail previews are intentionally independent. Do not replace a curated card image when changing a detail-page first-page preview. Detail previews must fit narrow screens without side framing or page-level horizontal overflow.

## Visual System

- The active site font is the locally served Helvetica Neue face at `assets/fonts/helvetica-neue-regular.woff2`, configured in `_sass/_academic-theme.scss`.
- The eight editable palette values are `--portfolio-color-1` through `--portfolio-color-8` in `_sass/_academic-theme.scss`.
- Primary light-mode accent: `#123b63`; darker interaction state: `#0a2742`.
- Mathematics uses `#34495e` in light mode and `#d2dce5` in dark mode.
- Do not reintroduce violet, magenta, pink, or purple into custom portfolio components.
- Light mode is the first-visit default. The user's explicit theme choice may persist in `localStorage`.
- Clickable elements use subtle scale/colour motion. Scroll reveals use the slower shared duration and respect `prefers-reduced-motion`.
- Maintain visible keyboard focus, accessible contrast, and no page-level horizontal overflow.
- Cards do not have action-link rows or the divider that used to precede them. Card images and titles remain links; actions belong on detail pages.

Main custom presentation files:

- `_sass/_academic-theme.scss`: palette, font, semantic theme variables, motion tokens.
- `_sass/_portfolio.scss`: portfolio layouts, cards, detail pages, interactions, responsive behavior.
- `assets/js/theme.js`: light-first theme behavior, page-entry motion, and scroll reveals.
- `_includes/portfolio/card.liquid`: card markup.
- `_includes/portfolio/section.liquid`: homepage selected/archive pattern.
- `_layouts/portfolio-item.liquid`: paper, note, and project detail pages.

## Mathematics

- Math is enabled through al-folio's native `al_math`/MathJax integration (`enable_math: true`).
- Inline math uses `\( ... \)`.
- Display math uses `$$ ... $$`.
- Preserve mathematical meaning exactly; do not convert equations to images.
- Display containers must scroll internally when unavoidable and must not create page-level mobile overflow.
- Regression pages include:
  - `/papers/unit-region-factorization.html`
  - `/papers/stepping-stone.html`
  - `/notes/random-variables-as-vectors.html`

## al-folio v1 Ownership

The starter normally owns wiring, content, documentation, and integration tests; shared runtime behavior belongs to the owning `al-*` gem. This personalized site intentionally keeps a narrow set of local overrides. `test/style_contract.js` contains the reviewed allowlist.

Do not add new files under `_includes`, `_layouts`, or `_sass` without reviewing the ownership boundary and updating the allowlist deliberately. Run the style contract after any override change.

## Required Validation

Run from the repository root:

```bash
docker compose run --rm --no-deps --entrypoint bundle jekyll exec jekyll build --destination /tmp/_site --quiet
docker compose run --rm --no-deps --entrypoint node jekyll node_modules/prettier/bin/prettier.cjs . --check
docker compose run --rm --no-deps --entrypoint node jekyll test/style_contract.js
git diff --check
```

The Prettier command assumes the ignored local `node_modules/` directory exists. See the private machine runbook for setup and alternatives.

For visual work, start the Docker site and verify desktop/mobile, light/dark mode, keyboard focus, navigation, mathematical rendering, image aspect ratios, and horizontal overflow. Do not claim visual verification unless it was actually performed.

- The latest CV reference is a user-supplied private XeLaTeX source (2026-10-28). **Never publish the private TeX sources, phone number or personal details** as website artifacts.
- Default CV mode is **full-width reading / Balanced spacing**; the optional paper preview and actual browser printing default to **LaTeX · extra compact**. Keep one shared customization menu with separately remembered reading/paper densities. Printing temporarily applies the current paper density and restores the reading view afterward. A selectable description-marker control defaults to em dashes, with bullets or no markers also available. The structured YAML follows the LaTeX's intended section order while preserving additional verified records. Do not reintroduce copied mismatched library descriptions or out-of-date research statuses.
- Optional `role` and `subtitle` entry fields support role/activity typography without discarding canonical titles or URLs. Source notes and detailed reconciliation are maintained in `docs/CV_HANDOFF.md`.

- The CV starts full-width with **collapsed settings**: icon-only chevron at upper left and a print icon below. Do not restore a wide button toolbar by default. Keyboard and screen-reader labels must remain functional. The theme back-to-top control is disabled site-wide in `_config.yml` (`back_to_top: false`), with CV CSS retained as defensive fallback.
- CV icons appear **only beside institutions/organizations**, using verified logos or fallback pictograms; do not insert icons before position titles, awards, credentials, skills or languages. Preserve the `Show icons` toggle in both screen and PDF layouts.
- The CV **Credentials** section is a curated snapshot of `_data/credentials.yml`: completed specializations first, then independent courses in exactly their source order. Do not invent statuses or copy constituent courses as new distinct specializations. When editing credentials, update both sources together or use a verified synchronization workflow.
- The two Elsevier CV records have distinct statuses: **Under Review** at _Discrete Applied Mathematics_ and **Under Revision** at _Computational Geometry_, synchronized with the current individual paper pages. Do not imply acceptance or publication.

- The owner's UDLAP crest applies to academic-section CV entries; the orange UDLAP wordmark applies to professional/nonacademic entries. Both and the owner-supplied Paletas Loreto, MAA/Putnam, FIRA and Kaxa Nuk logos are stored locally as optimized WebP assets under `assets/img/cv-organizations/`; keep fallback icons for loading failures. The redundant second "Academic Assistant in Matrix Theory Course" entry is intentionally removed.

- The `/papers/` archive puts all unsubmitted manuscripts, lectures and tutorials in the **Working Drafts & Ongoing Research** section below actual submitted manuscripts; it has **no separate Featured section**. The first item in the working-draft grid is _Smoothness-Integrated Trend Distances with Nonzero Difference Drift_. Its detail page is `_pages/papers/smoothness-integrated-trend-distances.md`.
- The same trend-distance manuscript appears first in the CV Research section. Do not conflate its mathematical definitions and synthetic example with empirical change-point validation or a completed agricultural application. The PDF upload remains a chat attachment and is not a website asset: do not add a `pdf` link until a real public PDF is published.

- Five uploaded manuscripts/learning documents (Oct 2026) and the earlier smoothness-distance draft are in the same **Working Drafts** grid, sorted by `importance`, never marked `featured: true`; the Submitted Manuscripts section remains above them. The newer JFM WTI reviewer manuscript has an owner-confirmed **Submitted** status as of 2026-11-09; that is not equivalent to Under Review or acceptance. Other working drafts have unverified submission. The 53-slide Componentwise Isomap item is a **lecture** and the seven-page Max-Cut/EVA item is a **tutorial**, not submitted papers.
- Their corresponding five entries appear just after the smoothness-distance first entry in the CV Research section. Keep the coauthor Daniela Cortés-Toto on the PLS Python manuscript; preserve anonymity of `remef_blinded_draft.pdf` in its public portfolio page. These five PDF binaries are not yet hosted; do not generate links to nonexistent PDF assets. Follow `docs/CV_HANDOFF.md`.

- The CV organization-logo coverage audit is `docs/CV_LOGO_AUDIT.md` and its reproducible, dependency-free checker is `scripts/audit-cv-organization-logos.mjs` (`node scripts/audit-cv-organization-logos.mjs`). Colegio Loyola's owner-provided mark is stored locally as `assets/img/cv-organizations/colegio-loyola.webp`. BUAP uses sourced vector artwork; Actinver now uses the owner's uploaded square A-dot logo (`assets/img/cv-organizations/actinver.webp`), not the earlier Wikimedia wordmark. All source code for the five CV-only Python-library icons is local SVG. Remaining unmatched labels are generic noninstitutional placeholders, not schools or employers. For recognized institutions still on Google favicons, prefer properly sourced institutional identity assets before replacing them; never invent brand graphics.

- The six newly documented PDFs are represented by **twelve real, owner-provided PDF-page screenshot assets** stored at `assets/img/portfolio/pdf-page-shots/`. Each card `image` is a cropped figure-page AVIF; each portfolio detail `detail_image` is the PDF's first-page AVIF. Keep them separate and keep source-page provenance in `docs/CV_HANDOFF.md`. Original PDFs are not hosted by this image-only update.

- Regression guard for the Papers archive: six October 2026 research uploads
  previously failed to publish due to literal `\\n` text between YAML
  front-matter keys. Jekyll can emit YAML warnings while returning a
  successful overall build. The rendered archive must contain **4 Submitted**
  plus **12 Working Drafts** (the original seven plus six uploads), and all
  six `/papers/<slug>.html` pages must exist. The deploy workflow now runs
  `node scripts/verify-paper-archive.mjs` after Jekyll; do not remove or
  bypass this check. Preserve the user's figure card / first-page preview
  distinction.

- In the CV's Programming Experience section, **AbaQuant**, **ProximityGraphs**, **Trend Estimation**, **AwesomeFigures**, and **Docling Math** carry distinct CV-only SVG project marks under `assets/img/cv-organizations/` and corresponding named `organization:` identities. The individual's role includes author credit: **Author & Lead Developer** for AbaQuant, **Co-author & Maintainer** for the collaborative ProximityGraphs, and **Author & Maintainer** for Trend Estimation, AwesomeFigures and Docling Math. Do not change the separate OpenAI Python SDK role from **Contributor** to author. Project marks belong only beside the project/organization line, not titles or skills.

- Four-field CV event metadata contract: every event-based record has its canonical title, role/category, date, and real institution/organization **or** a non-institutional `context`. The CV template renders context without an organization logo. Static `Technical Skills` and `Languages` have different structures and should not receive fabricated dates. Descriptive bullets are optional and intentionally absent from some credentials; preserve previously requested omissions. Do not invent dates or journal affiliations. The affected unknowns are three active Python-library start dates. Four-field consistency is tested in `test/style_contract.js`; see `docs/CV_HANDOFF.md`.

- The six 2026 working-draft/lecture/tutorial PDFs have now been uploaded to the public site and use the exact `papers/EspinoMontelongo-2026-Short_title.pdf` scheme (see `docs/CV_HANDOFF.md`). Preserve their PDF binary data, canonical links in both `_pages/papers/` and `_data/cv.yml`, figure-card thumbnails, and first-page detail previews. `scripts/verify-paper-archive.mjs` verifies built PDFs as well as the updated 4-submitted/12-draft count. Do not silently revert to old upload names or the earlier "PDF not hosted" assumption.
- Caution: the public `EspinoMontelongo-2026-WTI_Asian_Options.pdf` identifies an author while the WTI document is a blinded draft. That historical PDF is not the newly submitted JFM reviewer manuscript; do not reuse its author-identifying version in anonymous review. The 2026-11-09 user-provided JFM submission is confirmed separately.

- Harvard CV template: preserve the owner-requested four-corner **header only**: **organization + logo** left/top, **role/title** left/below; **city/state** right/top, **date** right/below. This style is scoped to `data-cv-template="harvard"` and applies to wide, paper preview and print. It must not turn the CV into two content columns, hide source links, add icons to job titles, or override the em-dash description setting. Unaffiliated research can show its factual `context` above the role, not a fabricated institution. Regression guard is in `test/style_contract.js`.

- The CV settings-chevron is **name-anchored on the far RIGHT**, not viewport-fixed: positioned absolutely beside the CV header. A Print / Save PDF button now lives **inside the expanded Display/customization panel** at `#cv-print` (the owner explicitly reinstated a menu action); no extra floating print icon/left rail is permitted. Ctrl+P / Cmd+P still works. They scroll away with the header and must **not reserve a left rail/gutter** for the remainder of the document. Expanding the customization menu overlays a scrollable panel without shifting the icons or CV body. The header alone gets **right** padding for the toggle. Keep them excluded from print. See `test/style_contract.js`.

- **Current CV research structure (2026-11-12):** After `Professional Experience`, the CV has `Submitted Manuscripts` (**4 actual journal submissions**), `Completed Research` (**6 finished non-submitted outputs**) and `Working Drafts & Notes` (**7 unfinished working papers or independently labeled lecture/tutorial/notes**). All 13 prior non-submitted entries are preserved and retain original dates, descriptions, authorship, repositories and publication stages. Completed Research contains the four UDLAP mathematics-support study-lead reports, the completed latent-risk project and Zenodo-archived Stepping-Stone volume-validation software. The working section retains the three PLS drafts, Isomap lecture, Max-Cut tutorial, handwritten trend notebook and L² notes. Do **not** call completed internal research peer-reviewed publication, or claim a completed lecture/tutorial is an unfinished manuscript. The retired Volunteering item remains in `_data/cv_archived.yml`.
- The three earlier submitted manuscripts (not all first-authored) have user-confirmed CV and paper-page display dates: **Unit-Region Factorization — Jun 2026**, **Stepping–Stone — Aug 2026**, **When Do Activation-Patching Effects Add Up? — Oct 2026**. Do not attach `— Present` to submission-month dates. Preserve original review statuses pending direct evidence of changes. The SN Computer Science organizational line is **not** a hyperlink; remove only its `organization_url`, leaving portfolio/PDF/reproducibility links untouched.

- **AbaQuant published writing:** The La Catarina 26 Oct 2026 `AbaQuant. Finanzas matemáticas, valuación y gestión del riesgo` article is coauthored by Heriberto Espino Montelongo and Owen Paredes Conde. It belongs in the Papers page's separate **Published Articles & Technical Writing** category (and matching CV section), not in Press & Media, Submitted Manuscripts or Working Drafts. Its page uses `portfolio_type: article` and the owner-supplied local AVIF screenshot. Keep existing submission and research-note counts; as of 2026-11-15 the technical-writing section contains 2 entries, but only the La Catarina AbaQuant article is an externally published article. The ProximityGraphs author-hosted preview is an unsubmitted editorial draft. See `docs/CV_HANDOFF.md`.

- All archive search/sort/view menus are **collapsed by default** behind
  a native `<details>` chevron (`>`) at the top left of each archive.
  Default view is **List** even without JavaScript (explicit
  `data-view="list"`), with **Compact list** and **Grid** available in the
  expanded controls. Applies to Papers, Projects, Notes, Press, and
  Credentials. Avoid introducing expanded toolbars or reverting to grid
  on reset. The CV customization controls are a separate component.
- The Papers archive section order is **Submitted Manuscripts**,
  **Published Articles & Technical Writing**, **Working Drafts &
  Ongoing Research** (3 + 1 + 13 existing records). Keep the authorship
  and review statuses unchanged, and preserve section-local sorting.
- Europass mode must follow the European Commission CV information architecture: **Work Experience → Education and Training → Personal Skills (mother tongue, other languages, digital skills) → Additional Information**. Preserve all user-selected CV sections, reorder only the Europass presentation, and show the date in a left column with qualification/role/employer to the right. Never fabricate missing CEFR subskill scores or claim the output is an official EU-issued Europass PDF. All sections must appear in the A4/Letter paper preview and browser print, and source YAML stays intact.
- Harvard paper preview and the real print version must match the requested two-sided heading (organization/name left, city/date right) at _physical page width_, including on narrow browser windows. No excessive viewport-dependent word wrapping. The only left-header control is the settings chevron; do not reintroduce the printer icon. Browser interaction checks are in `test/visual/interactions.spec.js` and static checks in `test/style_contract.js`.

- Wide **reading mode** (Balanced or Compact) groups each CV entry's title, organization, links, and highlights into a cohesive typographic block, with the organization more prominent than descriptive text. It also covers chronological sorting. These CSS overrides apply only at `data-cv-preview="reading"`, explicitly excluding LaTeX density, Harvard, and Europass; do not let them affect actual print or paper previews. See `docs/CV_HANDOFF.md`.

- The default wide CV reading view now uses **one typeface, 0.96rem font size and 1.36 line-height** for title, institution, context, links, description and dates, with a consistent **0.24rem gap** between successive rows and highlight paragraphs. Visual hierarchy relies on weight (title 750, institution 600, body/links 400) rather than changing font size or introducing unequal spacing. This stays scoped to reading/non-LaTeX densities and excludes Harvard and Europass, preserving physical PDF layout.

- **CV skill bullets (2026-10-28):** Each `_data/cv.yml` highlight must state
  one verifiable technical skill and its application, not a list of unrelated
  methods. Keep printed copy <=94 characters per list item; the CSS uses
  visible, single-line print bullets and preserves normal full-width wrapping.
  Review `docs/CV_HANDOFF.md` and compare newer LaTeX CVs in
  `heri-espino/heri-latex/Curriculum Vitae/Legacy/` for factual provenance.
  Do not invent causal effects or change manuscript statuses. Run CV source
  contracts and Chromium print-overflow checks before merging.

## Social Link Preview Asset (2026-10-29)

- The site-wide Open Graph image is `assets/img/og-mountain.jpg` (mirrored in `_images/`), derived from the owner's supplied monochrome mountain photo, used **only as link-preview metadata**. The CV page explicitly selects the same image in its front matter. Do not display this asset as a CV or homepage hero unless explicitly requested.
- Social crawlers, including LinkedIn, require a public raster image. Keep `serve_og_meta: true`, reference `og_image: og-mountain.jpg` in `_config.yml`, and verify the built HTML exposes an absolute HTTPS `og:image` URL. Avoid SVG for the default OG image. Existing `og-card.svg` legacy artwork is retained but no longer the global default.
- For stale social previews after deployment, request a fresh scrape with LinkedIn Post Inspector; caches and deployment propagation can delay updates. See `docs/SEO.md`.

- **CV selection and Coursera (2026-10-29):** Four specific items were intentionally omitted from `_data/cv.yml` (Trend Estimation Methods / Optimal Smoothness Index, Privileged Template Priors CNNs, Systemic Liquidity-Crisis Agent-Based Model, Bayesian Uncertainty in WTI Options). **Do not infer deletion of their public papers, projects, PDFs, or code.** The CV has 9 Research (including Stepping–Stone volume-validation research software) and 7 Research Drafts entries; the published technical article is separate. Keep all 10 Coursera Specialization records with exactly one ≤94-character competency-oriented highlight each. The evidence is in the latest and commented versions of `heri-espino/heri-latex/Curriculum Vitae/`, documented in `docs/CV_HANDOFF.md`. Standalone courses remain undescribed unless explicitly requested.

- **Final PR #47 additions (2026-10-29):** Owner-confirmed competition subjects (KN Hack quantitative crypto ML, BugaMap actuarial insurance, Coppel retail methodology), Streamlit student/tutoring dashboard and risk-screening work, a separate Stepping–Stone volume-validation research-software record with Zenodo DOI, and ORCID/Scholar/ResearchGate/SSRN contacts have been added. Research now has **9** records, Research Drafts **7**. The Stepping–Stone manuscript is **Under Revision** per its current paper detail page, while Discrete Applied Mathematics and SN Computer Science remain **Under Review**. The 2025 UDLAP Olympiad edition is intentionally omitted due to contradictory archival numbers; do not manufacture one. Updated 2026 Olympiad and Stevens dates use the newest `heri-latex` source. The site's research and paper archive contents have not been removed or reordered.

- **Auto-balanced CV print whitespace (2026-10-29):** See `docs/CV_HANDOFF.md`. One-page A4/Letter selections receive a measured top offset so unused paper space above/below is approximately equal, calculated under the chosen paper density, font size, print margins, and section filters; multi-page CVs retain symmetric fixed `@page` margins and native pagination. Keep offscreen measurement hidden in wide reading mode, restore density, and test both one-page and multi-page layouts.

- **Scholarship-impact CV pass (2026-10-29):** Ten `_data/cv.yml` highlights now communicate verified scale and relevance in at most 81 characters each. Preserve the distinction between observed cohorts (6,627 / 3,241 students; 26,140 classroom observations / 769 classrooms), Agrocebada's 59 unobserved-target estimates, and _actual downstream impact_. Never fabricate beneficiaries, causal educational effects, deployment or community adoption. Evidence, source links and follow-up validation are documented in `docs/CV_HANDOFF.md`; retain the 94-character print contract.

- **Mathematics Learning Center research leadership (2026-10-29):** User-confirmed autonomy to frame institutional research questions, independently design analyses, explain findings to technical and nontechnical leaders, and propose improvements. The CV retains its five technical bullets and adds three short leadership/translation/decision-support bullets (maximum 87 characters). Do not claim student/instructor wrongdoing, causal effects of tutoring incentives, or implemented institutional changes. See `docs/CV_HANDOFF.md`.

- **CV institutional/Zenodo updates (2026-10-30):** The UDLAP directory lists `Preety Good Quantum OE` (official spelling), Spring 2026, with the owner's public UDLAP email. The President role now links to the canonical directory **without** the `#:~:text=` fragment (updated 2026-11-10), to avoid malformed/redundant printed links; printed CV pages suppress the duplicate resource line but retain the clickable role and organization. The interactive CV still displays the resource link. Match the approved quantum-cat artwork before generic UDLAP (`assets/img/cv-organizations/preety-good-quantum-cat.webp`); retain the older navy-Q asset as historical provenance; do not confuse it with AbaQuant. AbaQuant's icon uses canonical `AbaQuant/AbaQuant/docs/_static/q_dark.png`. Zenodo links get a purely decorative official icon beside accessible labels; CIMAT is credited as _presentation venue_, not research employer. Trend Estimation begins May 2026 (original repo creation); AwesomeFigures October 2026; Docling Math September 2026; all Programming Experience entries are marked ongoing at owner's request; Marp is in Visualization & Documents. See `docs/CV_HANDOFF.md`, preserve historical logos and research classification boundaries.

- **Author-supplied SSRN/tracker links (2026-10-30):** Stepping–Stone CV links its existing SSRN abstract 7634746 (also on the canonical paper page). Unit-Region links its Elsevier Author Hub tracking page in the CV and as a _secondary_ `resource_url` on the paper page, preserving the primary PDF. This UUID-bearing tracker can be a private capability link: never treat it as a publication or as evidence of a new review decision; remove/revoke if the owner discovers it exposes nonpublic editorial material. See `docs/CV_HANDOFF.md`.

- **Academic project images (2026-10-30):** Nine course projects now use unique editable 1200×675 card SVGs and separate 794×1123 A4-overview SVGs. Exact executed notebook figures are embedded in the S&P 500, Star Wars and crypto cards; other diagrams are explicitly schematic. The A4 pages are source-derived overviews, **not scans of original first pages**. See `docs/ACADEMIC_PROJECT_VISUALS.md` for project-to-source mapping, visual limitations, and image-handling rules. Run `node scripts/validate-academic-project-visuals.mjs` and the Jekyll/browser checks after any visual changes. Do not delete the older generic SVGs because unmodified project records may still reference them.

- **Specific study methods (2026-11-02):** Four UDLAP Mathematics Learning Center CV bullets now report precise methods rather than generic cohort analysis: five-state classification with nine sensitivity definitions; instructor clustering via Kolmogorov–Smirnov grade-distribution distances; support-use conditional continuation rates; and PLM Wald tests of grade associations with tutoring use. KS clustering and PLM/Wald details came directly from the owner. Preserve the observational, noncausal interpretation; do not reintroduce vague bullets or delete the preserved dataset counts in the individual research pages. See `docs/CV_HANDOFF.md` and source contract tests.

- **CV issuer-logo and ProximityGraphs citation update (2026-11-02):** NYU must use the original stacked-color SVG at `upload.wikimedia.org/wikipedia/commons/6/66/Nyu_stacked_color.svg`, not the redirecting Commons Special:FilePath short logo; Pragmatic AI Labs must use `https://paiml.com/assets/img/logo.png`, not a Google favicon. Both are linked through `_data/credential_issuers.yml` for CV and credentials and retain fallback initials when an image fails. ProximityGraphs CV Programming Experience and its project detail link docs, maintained GitHub, PyPI and Zenodo software DOI `10.5281/zenodo.21088183`. Preserve user-supplied 2026 software BibTeX with the three named contributors, MIT, v0.1.0a2 and original bibliographic GitHub URL; distinguish it from the current organization-hosted GitHub link. See `docs/CV_HANDOFF.md`, `docs/CV_LOGO_AUDIT.md` and source contracts.

- **Standalone-course summaries (2026-11-02, owner request):** All 13 `role: "Course"` credentials now require one technical description (≤94 characters), synchronized verbatim between `_data/cv.yml` `highlights` and `_data/credentials.yml` `description`. The `/credentials/` page shows summaries in ordinary list/grid views and hides them in compact view. An earlier restriction against adding Penn finance/IESE storytelling descriptions has been explicitly superseded by the newer user request. Preserve all institution names, links, IDs, dates (subject to subsequent owner corrections), order, and the 10 Specializations. Legacy XeLaTeX sources and official DataCamp/Coursera syllabi are documented in `docs/CV_HANDOFF.md`; source tests check both catalogs and print length. Do not fabricate applied project outcomes.

- **Name-first CV header / menu Print / print raster graphics (2026-11-02):** The owner explicitly asked to remove the on-page `Curriculum vitae` eyebrow, increase the name size and boldness in reading/preview/printed modes, and add `Print / Save PDF` inside the existing expanded Display/settings panel—not a floating toolbar button. The action uses `window.print()`; both it and native Ctrl+P invoke `beforeprint` to temporarily replace loaded SVG-only graphics with resolution-bounded (≤960 px, 2× CSS pixels) bitmap canvases, and `afterprint` restores the original DOM/image nodes. This keeps CV text and links as actual text in the browser PDF instead of making the entire document a bitmap. Already-raster PNG/JPEG/WebP artwork is not re-encoded. PDF size reduction varies by print engine and number/complexity of images; do not guarantee smaller bytes. Tests check header, menu action, reversible raster, and source guards. See `docs/CV_HANDOFF.md`.

- **CV stale screenshot and Print menu visibility (2026-11-02):** Verified the current deployed `gh-pages` `cv/index.html` at source commit `687b710`: it has no old `cv-eyebrow` “Curriculum vitae”, contains the Print control, and renders all 13 individual-course descriptions in the Credentials section. The owner screenshot showed a previously loaded pre-deployment page. The functional discoverability defect was real: the button was below the scrollable 92-entry settings picker. Keep **exactly one** Print / Save PDF button as the first action immediately below the Display-menu heading, with `position:sticky` within `#cv-settings-panel` so it remains visible when the menu scrolls; do not reintroduce viewport-fixed controls. Add build-based `?v=` to the CV JavaScript URL to prevent old script asset reuse after a fresh navigation. Verify through browser tests (scroll the settings panel and inspect course highlights in A4 paper preview), not only static source scans. Remind users who kept old HTML tabs open to hard reload with Ctrl+Shift+R; a site edit cannot retroactively replace an already-open document without a reload.

- **Native CV print must use real paper-preview pages (2026-11-02):** Regression discovered that the previous `@media print` stylesheet forced `#cv-paged-preview {display:none!important}` and `#cv-document {display:block!important}`, so the Print button printed the full-width source rather than the user's A4/Letter page preview. The fixed path sets `data-cv-printing=true`, builds **all** measured pages via `renderPagedPreview(true)` (also for Ctrl+P when reading mode is selected), rasterizes only SVG graphics **inside the printable pages**, and uses `@media print` to print `#cv-paged-preview` with `#cv-document` hidden. Every generated page but the last has `break-after:page`; the user's existing dynamic `@page` size/margins remain authoritative, without a second sheet-padding margin. `afterprint` restores prior density, disclosures, bitmap imagery and reading/paper screen mode. Native-beforeprint can run after media changes: `data-cv-print-measuring=true` enforces true physical-sheet dimensions during pagination even then. Browser tests must assert displayed print clones, source hidden, page breaks, and a real PDF generated for A4 and Letter. Do not regress to merely switching density on `#cv-document`. See `docs/CV_HANDOFF.md`.

## JFM submitted manuscript and public evidence (2026-11-09)

The user explicitly confirmed submission to Wiley's _The Journal of Futures Markets_ of
**When Does Posterior Integration Change Option Values? Evidence from WTI Average Price Options**.
It is **Submitted**, not proven to be Under Review, accepted or published.
Update the existing canonical paper URL
`/papers/posterior-integration-volatility-wti-asian-options.html`, not a duplicate page.
The paper moves into Submitted Manuscripts and the CV into Research (not Research Drafts);
`_pages/papers.md`, `test/style_contract.js`, and
`scripts/verify-paper-archive.mjs` reflect **4 submitted + 12 working drafts**.
The Wiley brand mark is the official-domain favicon in
`_data/cv_organization_logos.yml`; it appears only next to the organization line.

The two anonymous PDFs are byte-for-byte identical to the owner-supplied files
and private JFM package run `41738924069`, artifact `13280636487`.
Their public website paths and SHA-256 are:

- `papers/when-does-posterior-integration-change-option-values.pdf`
  — `5f5063654bc62c0aab51f3620e90ab9292214dd72cdae421c4bca0ebe3986043`
- `papers/when-does-posterior-integration-change-option-values-supplement.pdf`
  — `edf24cf45fbc5678911608f12b19069473d29455985b5a5c2e3fc323d5ca4111`

The cropped **Figure 1 from page 6** is the list-card image, whereas the complete
first manuscript page is `detail_image`, and the complete first supplement page
is displayed inside the paper detail body. Preserve both PDFs and all three
independent binary previews in Git. The original older public WTI draft PDF is
left untouched, but no longer used as the newly submitted manuscript.
The reviewer files must stay anonymized; identifying title page, editable
source ZIP and commercial market data are **never** exported.

## Owner-curated Papers listing exclusions (2026-11-09)

By explicit owner request, the six records listed below must **not appear as
cards in `/papers/` or in the homepage Papers preview**, but their Markdown
sources, compiled detail pages, PDFs, images, original research repositories,
and CV entries must **not be removed**. Use
`hide_from_papers: true` in the corresponding `_pages/papers/` front
matter and apply `where_exp: "item", "item.hide_from_papers != true"`
after selecting `portfolio_type: paper` in both `_pages/papers.md`
and `_pages/about.md`.

Unlisted sources:

- `privileged-template-priors-cnns.md` (direct route: `/projects/cnn-primitive-bases.html`)
- `bayesian-parameter-uncertainty-wti.md`
- `guerrero-penalized-trend-estimation.md` (direct route: `/projects/sp500-trend-comparison.html`)
- `smoothness-integrated-trend-distances.md`
- `dynamic-forecast-optimal-smoothness.md`
- `smoothness-indexed-pls-python.md`

The current public Papers archive count is **4 Submitted + 1 Published
Article + 6 Working Drafts**, rather than the historical 4+1+12. The
six hidden research records continue to exist and remain accessible at
their original URLs; do not remove them from the academic research
index or machine-readable catalog without a separate user request.
The JFM/Wiley submission remains listed and unchanged. Production guard
`scripts/verify-paper-archive.mjs` validates both the exclusions and
the preserved detail routes. Historical count notes elsewhere in
this file describe the archival state before this request.

## Mathematical notes consolidated into Research Drafts (2026-11-10)

The owner retired the public **Notes** navigation/homepage category and
requested adding the 31-page handwritten `notes on trend estimation.pdf`
upload as a research draft. Do **not** delete existing sources or PDFs.
The `/notes/` landing route now contains a migration notice and
`nav: false`; individual note URLs are preserved. The existing
`Random Variables as Vectors` note was reclassified as
`portfolio_type: paper` so it appears in **Working Drafts & Ongoing
Research** alongside the new trend-estimation research-notebook page
`/papers/handwritten-trend-estimation-notes.html`.
This is an unsubmitted handwritten notebook, not a journal paper.

The new entry is also in the CV's **Research Drafts** (7 entries,
up from 6), using a stable paper-detail URL and related GitHub code.
The Papers archive shows 4 submitted, 1 published technical article
and **8 visible working-draft/research-note entries** (up from 6).
The old six paper listing exclusions remain in force.

**PDF availability (updated 2026-11-16):** The owner has committed the
handwritten scan to `notes/notes on trend estimation.pdf` (4,312,328 bytes
on the verified repository listing). The note detail page uses that
public PDF path and the CV links to it. The card thumbnail is generated
from **page 1 of this same PDF** using
`scripts/generate_handwritten_trend_preview.py`; the detail preview is
the user's separate spectral-eigendecomposition screenshot. Keep those
preview images distinct. The notebook is still unsubmitted research
notes, not a peer-reviewed article. Earlier PDF-upload blockers are superseded.
The `_pages/notes.md` migration route remains to avoid breaking prior
links, but should not be re-added to top navigation.

## CV layout and disclosure controls (2026-11-10; latest)

The owner requested **Modern Minimal** as the _default and Reset_ template,
on both wide and mobile displays. The other five templates remain selectable.
In the default grouped view the section order is: Education, Professional
Experience, **Submitted Manuscripts (4)**, **Manuscripts (13)**, then
Programming Experience and the existing remaining sections. The former
`Research` and `Research Drafts` records are reorganized, not discarded.
Only the four genuine submissions belong under Submitted Manuscripts. The
`Manuscripts` label is an umbrella for working manuscripts, internal reports,
software research, project work, mathematical notes and teaching documents;
preserve their actual item-specific role/status labels.

**Volunteering is removed from the visible CV**, including paper preview,
print, timeline and section picker. The original Xalmimilulco research service
item remains in `_data/cv_archived.yml` (provenance only). Do not inadvertently
render that archive file through Jekyll.

The settings toggle now resides at the **right side of the owner's name**,
with right-side header padding and a right-aligned flyout panel; keep all
other CV content full-width. The collapsed toggle points left, the expanded
toggle points right. This must remain keyboard accessible, and the controls
must be excluded from print.

All native `<details>` sections remain open on initial load and usable
without JavaScript. User interactions in reading mode animate height with
the Web Animations API (280 ms) and a subtle entrance/exit fade. Under
`prefers-reduced-motion: reduce` native, nonanimated toggling is preserved.
Preview and print always include selected entries irrespective of collapsed
reading-view state and do not run disclosure animations.

Reorder storage was intentionally changed to `cv-section-order-v2`, because
the old `v1` section IDs no longer exist. Reset clears `v2` and restores
the new canonical YAML order. Europass retains its separate European
section sequence until explicitly reordered; the underlying record fields,
dates, PDF links and journal statuses must not change.

## 2026-11-10 CV metadata and quantum print-link correction

Latest owner-confirmed details (supersede older screenshot/archive entries):

- Springer Nature · SN Computer Science submission (Activation-Patching):
  **Oct 2026; Puebla, Mexico** (journal/review status unchanged).
- Wiley · The Journal of Futures Markets submission (Posterior Integration):
  **Nov 2026; Puebla, Mexico** (remain **Submitted**, not accepted).
- SMM talk 8744, Asymptotic Characteristics of Proximity Graphs:
  **Oct 2026; Tlaxcala, Mexico**. The recorded-video link and
  prerecorded modality description remain unchanged.

The Preety Good Quantum OE **official directory link** is normalized to
`https://www.udlap.mx/vidaestudiantil/organizaciones-estudiantiles/`,
no text-highlight fragment. This corrects a redundant/awkward hyperlink in
paper preview without changing the organization name, logo, official
directory destination, or clickable live reading links.
A per-record `paper_hide_redundant_links: true` flag adds the
`cv-paper-redundant-links` class on resource links, hidden **only**
inside `.cv-preview-paper-body` for A4/Letter screen preview and print.
The organization/title remain clickable, and the underlining on the
printed organization label is suppressed. Preserve this behavior in
`test/visual/interactions.spec.js` and `test/style_contract.js`.

## Papers archive subsection split (2026-11-11)

The owner requested clear, distinct Papers archive sections. The live source
`_pages/papers.md` now keeps **4 Submitted Manuscripts**, **1 Published
Article**, **4 Research Notes, Lectures & Tutorials**, and **4 Internal
Research Papers**, in that order. The original `#working-drafts` anchor
continues to identify the notes/lecture/tutorial section, while the new
`#internal-research-papers` is the separate internal working-paper section.
The explicit `archive_group` front-matter values are `research_notes` and
`internal_research`. Do not infer editorial status from those group keys.
Keep individual descriptions, PDFs, author credits, manuscript stages and
existing detail URLs intact.

Notes/teaching group: handwritten penalized-trend notes, Random Variables as
Vectors in L², the 53-slide Isomap lecture and 7-page Max-Cut/EVA tutorial.
Internal research group: four pre-existing studies on incentive-linked
mathematics support, support use and classroom-relative grades, instructor
grading comparability, and longitudinal student engagement. All are
unsubmitted unless and until the owner provides different evidence. Six
previously unlisted records remain publicly addressable but excluded from the
Papers listing. `scripts/verify-paper-archive.mjs` and
`test/style_contract.js` enforce the group boundaries.

**PDF upload update (2026-11-16):** The handwritten PDF is now present
in Git under `notes/notes on trend estimation.pdf`. The detail page
points directly to it, the CV has a PDF link, and both thumbnail
and detail preview are separate notebook-derived images. This supersedes
the 2026-11-11 upload blocker; preserve the existing PDF bytes.

## Latest CV sections: Completed Research vs Working Drafts & Notes (2026-11-12)

The owner explicitly replaced the broad `Manuscripts (13)` section with two
accurate, independent, collapsible sections in this order, **immediately after
Submitted Manuscripts (4)** and before Programming Experience:

1. **Completed Research (6)**: Stepping-Stone Volume Validation (finished
   software with a Zenodo DOI); Student Engagement and Adaptation; Instructor
   Grade Heterogeneity; Support Persistence After Incentives; Mathematics
   Support and Classroom-Relative Performance (four completed study-lead
   internal reports); Estimation of Latent Risk in the U.S. Market Using
   Representative Variables (completed project / CIMAT school presentation).
2. **Working Drafts & Notes (7)**: the three distinct penalized trend
   estimation drafts (trend distances, dynamic forecast smoothness and Python
   backends), componentwise kNN-Isomap lecture, Max-Cut SDP/EVA tutorial,
   handwritten trend-estimation notes and Random Variables as Vectors in L².

The names describe **section grouping**, not new editorial claims. The four
submitted journal manuscripts remain unchanged. Keep all per-item labels,
PDFs, locations, dates, external URLs, numerical findings and ownership
unchanged. Do not conflate the four internal studies with journal
submissions. Keep the completed volume-validation software's archived
Zenodo DOI; do not classify it as an ongoing draft. The tutorial and
lecture remain educational outputs with their explicit Not Submitted roles.

`_data/cv.yml` is the canonical order. The Liquid renderer must style
both groups with the same full-width entry layout and academic metadata
as the old combined group. The browser's Europass order and labels must
include both independent groups, and paper preview/printing must show
selected records irrespective of disclosure state. The section-reorder
browser-local key is now `cv-section-order-v3` (old v2 IDs are intentionally
ignored); Reset restores canonical source ordering and Modern Minimal.
Update `test/style_contract.js` and `test/visual/interactions.spec.js`
before further structural changes.

## 2026-11-14 — CV print top alignment and link typography

- Short one-page CV selections are **top aligned**, not vertically centered. Both `cv-preview-paper-body` and the generated PDF begin with the name at the selected paper padding. Leave unused space beneath the content; preserve the user's A4/Letter and page-margin choices. Do not reinstate `--cv-print-top-balance` or JS-computed top padding.
- In printable paper bodies, every hyperlink inherits its enclosing row's font family, size, line height and weight, with no underline. The `href` remains intact and clickable; only the paper preview/PDF styles change, not the full-width reading view.
- The regression test `test/visual/interactions.spec.js` covers A4/Letter, short selections and complete CVs in screen preview and print media. The static contract in `test/style_contract.js` prevents accidental restoration of vertical centering.

## 2026-11-15 — CV issuer icons, visible DOIs, and research metadata

- **NYU and IESE icon correction:** In `_data/credential_issuers.yml`, use 128px Google favicon proxy URLs restricted to the institutions' official domains (`nyu.edu` and `iese.edu`), rather than the remote NYU stacked SVG and IESE's third-party JPEG. The CV reuses these mappings via `_data/cv_organization_logos.yml`; do not invent university logos, and retain the existing fallback icon if loading fails. Compact raster favicons also avoid the print-only cross-origin SVG canvas path.
- **All Zenodo resources visible in the CV** now carry their version-specific DOI as `doi:` in the original `entry.links` data. Liquid appends ` · DOI: 10.5281/zenodo.…` inside the same clickable link, in both full-width reading and physical paper/PDF preview. Preserve link destinations and decorative Zenodo icons.
- **Editorial labels:** Remove literal `Not Submitted` / `not submitted` only from `_data/cv.yml` display fields (role/context), without falsely implying acceptance or removing accurate working-draft, lecture, tutorial, notes, or internal-research distinctions. Independent paper metadata and submission status remain unchanged.
- **Context appearance:** `.cv-context` uses a readable blue-indigo (`#4c5781`) and the same compact paper font size as institution rows, not a faded gray aside; context is not an organization and still has no made-up institutional logo.
- **DOI verification caveat:** Zenodo record `23432463` was not independently accessible at the time of this edit. Its `10.5281/zenodo.23432463` identifier follows Zenodo's published DOI convention and the supplied record URL, but the record's final citation metadata should be reconfirmed before external scholarly use. Never elevate a Zenodo deposit to a peer-reviewed publication.

## 2026-11-15 — ProximityGraphs interactive feature as technical writing

- User requested adding the author-hosted `The Empty Space That Makes a Network` feature alongside `AbaQuant. Finanzas matemáticas, valuación y gestión del riesgo` in the CV and Papers archive. Implemented in `_data/cv.yml` under `Published Articles & Technical Writing` and `_pages/articles/the-empty-space-that-makes-a-network.md` with `portfolio_type: article`, `importance: 2`, existing `#published-technical-articles` section unchanged. **Current Papers counts: 4 submitted + 2 technical-writing cards + 4 research notes/lectures/tutorials + 4 internal studies**, with hidden record URLs preserved. The older count notes are historical.
- Source of truth for this feature is `heri-espino/proximitygraphs-siam-figures` (`article/main.tex` and `site/article.html`), with Heriberto Espino-Montelongo first and Héctor Maravillo second. The public interactive article is `https://heri-espino.github.io/proximitygraphs-siam-figures/article.html`. It is an **author-hosted, unsubmitted proposed SIAM News Software and Programming editorial feature**, not SIAM-published, accepted or peer-reviewed; no SIAM logo or publisher relationship should be assigned.
- The card illustration `assets/img/portfolio/proximitygraphs-empty-space-compare.svg` is an exact copy of `site/assets/figure04-compare.svg` from the source project (blob SHA `0565c4352ad970c72c5a283bf42fbe1e7ad44c5e`). It depicts the grounded 25-site Gabriel vs RNG comparison. Preserve the source repo and retain its original experiments/assets; do not conflate this educational feature with the separate ProximityGraphs software library or journal submissions.
- New source-level contract `test/style_contract.js`, rendered-page `scripts/verify-paper-archive.mjs`, and Playwright `test/visual/interactions.spec.js` guard 2 articles, correct author/status disclosure, resource URL, preview, CV printing, and original La Catarina entry.

## 2026-11-15 — Removal of redundant CV research context lines

The owner explicitly requested removing the standalone explanatory lines such as `Independent research software · numerical validation`, `Latent financial-risk modeling`, `Research working draft`, and `Mathematical research lecture`. This **supersedes earlier instructions** in this file to display independent research context or to style `.cv-context` in navy. All 8 `context:` fields in `_data/cv.yml`, including the newly introduced ProximityGraphs feature context, were removed. The `entry.context` Liquid branch and all `.cv-context` CSS rules (reading, Harvard, LaTeX, paper and print) are deleted. The Stepping-Stone row's context-only GitHub icon and its duplicate metadata are also removed; its original, clickable GitHub link in `links:` is retained.

Independent research **must not be assigned fictitious employers or institutions** to fill a layout field. Use the truthful title, role, date, genuine source/project links, and existing specific highlight bullets instead; review coauthorship and editorial status on the linked article details. The metadata contract now permits an independently produced CV entry without `organization:` or `institution:` provided it has a verifiable `links:` or `url:`; a dedicated regression test ensures no auxiliary research-context rows in reading, preview, or print. The ProximityGraphs manuscript still credits Héctor Maravillo on the portfolio detail page. Preserve all actual sources, statuses, and unsubmitted manuscript classifications.

## 2026-11-15 — Independent Researcher added to Professional Experience

- The owner explicitly approved including independent research and all **five** scientific libraries in **Professional Experience**. The first `_data/cv.yml` Professional Experience item is `Independent Researcher & Scientific Software Developer`, displayed as `Independent Researcher · Scientific Software Developer`, dated **Aug 2024 — Present** based on the documented start of AbaQuant. This describes independent and collaborative research/software activity, **not employment by an institution**: no fictitious `organization:`, `institution:` or `context:` line.
- Five tightly scoped experience bullets summarize the **four submitted (not accepted/published) journal manuscripts**, **TrendEstimation**, **AbaQuant**, collaborative **ProximityGraphs**, **Docling Math**, **AwesomeFigures**, and the published La Catarina article versus the **author-hosted proposed** interactive ProximityGraphs feature. The sentence about PyPI and Zenodo refers only to _selected_ package releases, not to all five projects. Links point to the public Papers archive and GitHub profile.
- Preserve the **five individual entries** and their verified authorship and links under `Programming Experience`. The OpenAI Python SDK remains a separate _Contributor_ entry. Preserve all other experience, scholarly categories, PDF/print display controls, DOI/Zenodo details and release status.
- Validation: `test/style_contract.js` checks truthful first-position and five-library coverage; `test/visual/interactions.spec.js` covers the real CV, on-screen paper preview and native print, including genuine sources and no invented institution. The extra high-level experience item must not be used to reclassify submitted papers as journal publications.

## 2026-11-15 — Per-degree free-text graduation dates in CV settings

- The CV **Customize CV** panel now includes a clearly labeled `Edit degree start and graduation dates` disclosure, populated from the two `Education` YAML entries via `degree.subtitle | slugify`: **Data Science** and **Actuarial Science**. Each accepts any **plain text completion string**, rather than enforcing a month/year picker or auto-normalizing a date. The original enrollment-start dates are preserved.
- The Liquid source stores a stable `data-cv-graduation-key` for each degree record; browser JS updates only the existing `.cv-date` element's `textContent`. Never use `innerHTML` or interpolate arbitrary date text into CSS, HTML attributes, DOM IDs or generated URLs. Underlying `data-cv-date` remains the trusted YAML string for chronological sorting.
- Per-degree overrides are saved **only in the current browser** under `localStorage["cv-graduation-text-v1"]` (not the repository or other visitors' copies). When storage is blocked, in-session edits still work. Changes are used for grouped view, chronological timeline, paper preview and native print/PDF; the preview cloning process shares edited DOM content. Empty completion text displays only the original enrollment start date.
- `Reset options` restores the source defaults for _both_ degrees and clears local saved overrides. A reload restores custom values when storage is available. The source `_data/cv.yml` dates remain unchanged until explicitly edited in Git.
- Playwright test `CV graduation text can be independently edited, printed, remembered and reset` verifies arbitrary wording, both degrees, print rendering, non-HTML injection, persistence, and reset. The static source contract ensures the customization controls and true YAML dates remain in place.

## 2026-11-15 — Independent-research provenance and current research status

The first Professional Experience item now makes the scientific stage of each output explicit: **four journal submissions** across **Elsevier (2), Springer Nature (1), Wiley (1)** correspond only to the four genuine records in Submitted Manuscripts. This is **submission**, not acceptance or journal publication; preserve their precise current statuses (two Elsevier journals: Under Review and Under Revision; Springer Nature: Under Review; Wiley: Submitted). The user is **currently developing TrendEstimation for statistical penalized least squares (PLS)** and separately exploring **Max-Cut / Max-k-Cut using semidefinite programming (SDP)**. These current investigations are **not** additional journal submissions or peer-reviewed publications. The existing seven Working Drafts & Notes and tutorial records remain distinct, including the Max-Cut exposition and PLS research drafts. The software summary names AbaQuant and collaborative ProximityGraphs with their actual PyPI listings and selected Zenodo DOI archives; do not imply all five library projects have released PyPI/Zenodo packages. The La Catarina article is published, while the ProximityGraphs interactive piece remains an author-hosted draft. All five summary bullet lengths remain ≤94 printable characters. Source and browser checks enforce the distinctions.

## 2026-11-15 — Concise mathematical research profile in the CV header

- By explicit owner request, `_data/cv.yml` contains a **first-person, concise** `cv.profile` paragraph joining mathematical theory, statistical/optimization models, reproducible computation, informed decision-making, and scientific communication (writing, visualization, presentations). This is a statement of scholarly motivation, not another credential or a new job.
- In `_includes/cv/render.liquid`, it renders as `<p class="cv-research-profile">{{ cv.profile | escape }}</p>` **below the contact links** in `.cv-intro`. It is deliberately **distinct** from `.post-description` (the generic site-page description). The print preview clone removes only `.post-description`, retaining the research profile in full-width, A4/Letter paper, and PDF.
- Typography uses ordinary inherited document color, moderate line-height, and compact 7.7pt paper/print size in `_sass/_cv.scss` to avoid oversized gray annotation styles. Do not turn the profile into a separate section or move it into research records. Keep HTML-escaped Liquid output for safety.
- Playwright and static source contracts cover the actual screen and printed profile. Preserve the independent-research/software role and the separately editable graduation dates introduced in PR #74.

## 2026-11-16 — Full independent-research bullets in reading; concise print copies

- The owner prefers the earlier **detailed six-category** presentation for the first Professional Experience item, with: **Mathematical research** (stochastic/computational geometry, machine-learning interpretability, quantitative finance, and separate active statistical/optimization work), **Scientific computing** (TrendEstimation statistical PLS, AbaQuant, collaborative ProximityGraphs, experimental Max-Cut/Max-k-Cut SDP workflows), **Research software engineering** (Docling Math and AwesomeFigures), **Technical writing**, **Reproducibility**, and **Research coordination** (convening meetings, writing reports, presenting progress, incorporating collaborator feedback).
- The six `_data/cv.yml` `highlights` are now structured as `{label, detail, paper}` entries rather than one-line strings **only for this independent-research role**. All other event bullets remain unchanged. `detail` is full factual context in the reading CV; `paper` plus the label is **at most 94 characters**, respecting the existing one-line PDF constraint. **Do not truncate, clip, or force long reading narratives into printed sheets.**
- `_includes/cv/render.liquid` emits two escaped spans per structured highlight: `.cv-highlight-detailed` and `.cv-highlight-condensed`, both with a bold category label. `_sass/_cv.scss` displays the full version in reading, the concise version in the actual paginated `.cv-preview-paper-body` for both A4/Letter and print media. Keep six list items, original markers, section controls and no-script behavior.
- The phrase **SDP (semidefinite programming)** is distinct from **SPD (symmetric positive definite)**. Describing the owner's implementation of solver-based SDP workflows does _not_ assert authorship of a new general-purpose SDP solver. Similarly, the four manuscripts are submitted to Elsevier (two), Springer Nature (one), Wiley (one) journals, **not accepted**. TrendEstimation and Max-Cut remain ongoing research, and the ProximityGraphs feature is an author-hosted draft. PyPI and Zenodo identifiers prove software distribution/archiving, not journal peer review.
- Static and browser tests now require all six categories, full narrative in reading, six concise visible text entries in paper/print, links and project specifics, and no overflow under existing print guards. Older five-bullet guidance for this role is superseded.

## 2026-11-16 — Owner-supplied logos and identical research bullets in reading/print

**Owner's latest instruction supersedes the earlier six structured/detailed independent-research bullets.**

- In `_data/cv.yml`, the first Professional Experience entry uses **eight ordinary string highlights**, with the exact same text in reading, paged A4/Letter preview and PDF. The first three cover (1) stochastic/computational geometry, ML interpretability, and quantitative finance; (2) four manuscripts **submitted** to Elsevier (2), Springer Nature, and Wiley; (3) **ongoing** statistical penalized least-squares TrendEstimation and Max-Cut/Max-k-Cut SDP research. The five remaining bullets summarize AbaQuant/ProximityGraphs, Docling Math/AwesomeFigures, technical writing, reproducibility, and meetings/reports/presentations/feedback. All are ≤80 characters after previous Europass print overflow. `_includes/cv/render.liquid` now renders all highlights as escaped strings; the unused `cv-highlight-detailed/condensed` CSS has been removed. Do **not** restore separate reading/print bullet copy or change journal statuses. Individual detailed manuscripts/software/articles remain intact.
- The owner provided **three exact artwork uploads** and asked for them as compact CV marks: the full square **Paletas Loreto** green-background wordmark, **NYU** (cropped precisely to the purple torch square, removing checkerboard/border and tiny NYU lettering unsuitable for 16px), and the red **IESE** shield (white background made transparent). Preserve colors/artwork; these are not inferred logos. Local optimized 144×144 WebP derivations are `assets/img/cv-organizations/{paletas-loreto-owner,nyu-torch-owner,iese-shield-owner}.webp` and are only ~1.1KB, ~1.9KB, ~4.0KB. Existing predecessor asset(s) are retained. Files were uploaded as real WebP blobs, not SVG/remote proxies.
- Paletas is matched by `_data/cv_organization_logos.yml`. NYU and IESE are defined once in `_data/credential_issuers.yml` and reused in CV logo matching and Credentials. `_pages/credentials.md` resolves local issuer images through `relative_url` for `/al-folio/` (and custom domain root), preserving offsite issuer URLs and existing visible fallbacks. Do not replace user assets with Google favicons or introduce fake endorsements.
- Source tests in `test/style_contract.js` require eight matching bullet labels, printed text length, WebP RIFF/WEBP signatures, local issuer source paths, and correct relative URL plumbing. Playwright `test/visual/interactions.spec.js` checks text identity across grouped/paper/print and actual loaded logo images on the CV and Credentials pages. Earlier icon/favicon and six-bullet handoffs in this file are historical and superseded.

## 2026-11-16 — Browser-editable CV research-profile paragraph

- The owner explicitly asked to edit the first-person `cv.profile` paragraph directly in the public CV configurator. The **Customize CV → Edit introductory description** disclosure is a multiline `<textarea id="cv-profile-text">`, initially populated from the **unchanged** `cv.profile` field in `_data/cv.yml` (the authoritative public default).
- The browser JS updates only `#cv-document .cv-research-profile.textContent` (no `innerHTML`, HTML parsing, script execution or changes to source YAML), and the page's existing grouped/chronological/paper-preview/print renderer clones this source. CSS `white-space: pre-wrap; overflow-wrap: anywhere;` preserves line breaks without allowing long tokens to escape paper margins. A blank user override is permitted.
- The override lives in the **current browser only** as `localStorage["cv-profile-text-v1"]`, like the independent graduation-date editor; blocked storage still allows in-session display and printing. A stored string of up to 20,000 characters is restored on load; `Reset options` restores `profileInput.defaultValue` and clears the key. Other visitors see the canonical published description. Do not claim browser editing changes the GitHub repository, canonical academic profile or other users' copies.
- Playwright coverage verifies live updates, multiline/paper/native-print, local reload, markup treated literally, blank overrides and reset; `test/style_contract.js` requires a safe and accessible textarea and persistence hooks. Do not regress the unrelated prior CV logo/bullets customization or the print-page clone logic.

## 2026-11-16 — Linear Algebra academic assistant: corrected original course contribution

The owner has **explicitly corrected and superseded** the older handoff's assertion that the Academic Assistant merely translated existing slides. In the `Professional Experience` entry `Academic Assistant — Linear Algebra` (UDLAP, Jan–May 2023), the owner authored **full-course LaTeX Beamer presentations**, covering systems of linear equations, vector spaces, linear transformations, eigenvalues, and complex numbers; presented the slides and revised them in response to feedback. Exactly **three concise string highlights** are required, each ≤80 printable characters. Preserve the original employer, dates and title. Do not reintroduce the obsolete “translated existing LaTeX slides” description. Keep `test/style_contract.js` and the Playwright reading/paper/print test in sync with the user-confirmed version, and do not infer a separate formal lecturer position.

- **CV print whitespace correction (2026-11-19):** A user-provided six-page A4 PDF showed a page-1 top offset of about 38.5 mm and underfilled middle pages. The paginator measured paper clones at larger screen fonts and gaps than the compact PDF used, so pages broke early. For CV-only printing, reset outer main/post top offsets, offer tighter margin presets (7/5/10/15 mm for latex/narrow/standard/wide), and keep LaTeX-density paper measurement typography exactly matched to the PDF. Preserve the real selectable text, hyperlinks, whole-entry pagination and A4/Letter controls. See `docs/CV_HANDOFF.md` and regression checks.

- **CV native print pagination correction (2026-11-19; supersedes prior forced-break advice):** The owner's latest PDF contained two nearly empty physical pages because screen-approximate `renderPagedPreview` page breaks were FORCED again inside browser print. Never force `break-after:page` on `.cv-preview-page`. Build all selected records as ONE continuous print clone with `renderPagedPreview(true)` and let Chromium paginate naturally using `@page` margins. The on-screen Paper preview remains approximate, not authoritative for actual physical breaks. Preserve all CV content, entry integrity, template and A4/Letter controls, links, SVG rasterization, screen pagination, and restoration. See `docs/CV_HANDOFF.md` and Playwright PDF page-count regression.

## 2026-11-20 — Edit both education dates in the existing CV panel

- The existing `#cv-graduation-editor` disclosure now edits **both** a degree's
  start date and expected graduation text for Data Science and Actuarial Science.
  It remains data-driven from `cv.sections.Education`; each degree has an
  accessible `fieldset`/legend and two labeled plain-text inputs. Do not add
  a second button or mutate `_data/cv.yml` for browser-local preferences.
- The original completion input IDs and `cv-graduation-text-v1` localStorage
  key are preserved for backward compatibility. New independent start-date
  fields use `data-cv-graduation-start-input` and
  `cv-graduation-start-text-v1`. Older saved graduation dates must load with
  the published start dates unless the user explicitly edits those starts.
- `syncGraduationDates()` writes only existing education `.cv-date.textContent`,
  joining nonempty values with `—` and never parsing user input as HTML.
  Published `data-cv-date` remains unchanged for the chronological sort.
  Grouped CV, chronology, screen paper preview, and native PDF clone the
  edited source. Browser reload restores both independent overrides, and
  **Reset options** clears both keys and restores both canonical fields.
- See `docs/CV_HANDOFF.md`, `test/style_contract.js` and the Playwright
  graduation-date editing and legacy-key regression tests. The 2026-11-15
  note describing immutable start dates has been superseded.

## 2026-11-24 — Elsevier Stepping-Stone paper published (supersedes earlier Under Revision notes)

- The owner provided the **published** Elsevier ScienceDirect article URL `https://www.sciencedirect.com/science/article/pii/S0925772126000453` and official DOI `10.1016/j.comgeo.2026.102287` for **Geometry and Volume of Stepping-Stone Diversion Neighborhoods in Euclidean Spaces of Arbitrary Dimension**, coauthored by Heriberto Espino-Montelongo (first author) and Héctor Maravillo. This explicitly supersedes all previous "Under Revision"/"Under Review" status instructions for this **one paper only**.
- Move the existing CV record from `Submitted Manuscripts` to `Published Articles & Technical Writing`, dated **Nov 2026** to reflect the online-publication announcement. Give it the true journal-paper role, Elsevier Computational Geometry status, DOI link and direct ScienceDirect link. Preserve existing portfolio URL, author manuscript PDF, SSRN preprint, Zenodo validation DOI, research highlights and authorship. Three other journal submissions remain pending; the independent research experience summary must reflect **one published Elsevier journal article plus three other submissions**.
- The canonical page `_pages/papers/stepping-stone.md` remains `portfolio_type: paper`, now with `publication_stage: published`, `label: Published`, `card_kind: Peer-reviewed journal article`, DOI and publisher link. The Papers archive includes this journal paper in its published section alongside the two technical-writing entries, keeping the section's existing anchor and all earlier article URLs. Counts: three submitted, three published/writing items, four notes/lectures/tutorials, four internal research.
- Do not infer a final volume/issue or exact day from the DOI. Journal online publication in 2026 may be assigned to a later 2027 issue; the user-provided publisher link and DOI are authoritative. Do not remove the preprint or numerical-validation resources, or promote unrelated manuscripts.
- Update source/Playwright, archive-verification, and structured-metadata contracts with this reclassification; see `docs/CV_HANDOFF.md`.

## 2026-11-24 — CV Manuscripts includes the published Stepping-Stone article (supersedes earlier CV relocation)

- **Latest owner instruction:** Keep the published Elsevier Stepping-Stone paper **in its original CV position**, alongside the three still-pending journal manuscripts. Rename the CV section from `Submitted Manuscripts` to **`Manuscripts`** (four records: one published, three pending) immediately after Professional Experience. This supersedes the earlier 2026-11-24 direction to put it under CV `Published Articles & Technical Writing`. Preserve the `Published` organization/status, first-author credit, publisher URL, official journal DOI `10.1016/j.comgeo.2026.102287`, SSRN, manuscript PDF, portfolio and **Zenodo validation DOI `10.5281/zenodo.21291269`** with no missing or duplicated record.
- The CV's `Published Articles & Technical Writing` section continues with its **two unrelated technical-writing entries**. Crucially, **the separate `/papers/` archive is unchanged**: the Elsevier article remains under its Published section rather than becoming a pending submission. Status and CV grouping are separate axes, not synonyms.
- Update all data-driven CV section references in `_data/cv.yml`, `_includes/cv/render.liquid`, `assets/js/cv-customize.js`, CV source/browser tests and handoff. The new canonical CV section slug is `manuscripts`. Browser-local `cv-section-order-v3` arrays containing the old `submitted-manuscripts` slug are mapped in memory to `manuscripts`, preserving user-specified order. Do not reset saved filters or user PDF settings.
- Future agents: do **not** move a published record out of the CV Manuscripts section merely because it was published; the owner explicitly wants mixed peer-reviewed stages in that CV grouping. Do not misrepresent the three pending works as published.

## 2026-11-24 — Manuscript display order (latest CV instruction)

- The owner explicitly requests **Stepping-Stone first, then Unit-Region Factorization** in the CV `Manuscripts` section. The actual YAML order in `_data/cv.yml` is (1) published Stepping-Stone, (2) Unit-Region Factorization, (3) Activation-Patching, (4) Wiley WTI options. This supersedes the immediately preceding note's order, not its section name or published status.
- Preserve each full entry and its journal DOI, Zenodo validation DOI, preprint, PDFs, and links. The separate Papers archive uses its own stage-based organization and must remain unchanged. Browser chronological sorting remains user-selectable; the default grouped CV follows YAML order.
- Keep a source-order invariant in `test/style_contract.js` and a displayed-order check in `test/visual/interactions.spec.js`.

- **Europass Minimal / Google Fonts:** Preserve the existing Europass and Modern Minimal templates. The independent date-left academic variant uses European ordering/labels, a centered narrower content measure, regular headings and no heavy rules. Six Google Fonts are available for all templates, requested only on selection; EB Garamond is the new variant's template default. Keep fallback fonts, font-load repagination, native print flow, source CV data, and existing controls intact. See `docs/CV_HANDOFF.md` for details and regression testing.

- **Unified Skills and Europass Minimal refinement:** At owner's request, all CV templates show one Skills section with comma-separated technical skill values and a final Languages category (Spanish Native, English C1, German/French A1). Keep the underlying Languages source records for other consumers; do not duplicate them in the CV. Keep the technical-skills stable section ID and migrate saved section orders by removing the obsolete languages ID. The old standalone Europass language table is superseded by this explicit instruction. Europass Minimal retains left-gutter dates but right-aligns their text and increases section spacing in reading, paper and print. See docs/CV_HANDOFF.md. The owner authorizes merging CV PRs after reasonable checks.

- **CV skills expansion and STIX Two Text:** Owner-selected keywords expand the existing comma-separated Skills section into 12 technical/methodology categories plus Languages. Preserve all prior skills and reported language levels; selected tool names are owner-reported skills, not claims of certification or work experience. STIX Two Text is the seventh on-demand Google Fonts family (roman and italic weights 400–700); EB Garamond remains the Europass Minimal default. Preserve fallback fonts, PDF pagination and all templates. See docs/CV_HANDOFF.md.

- **Concise published manuscript and project logos (latest owner instruction):** The CV Stepping-Stone record retains its full canonical name, first-author credit, Nov 2026 date, published metadata, ScienceDirect title link, journal DOI and Portfolio link only. No location, publication-status wording or redundant resource links are displayed. SSRN and PDF remain on the paper detail page; the separate Completed Research validation entry retains Zenodo. This supersedes previous CV link-preservation instructions, not the paper archive publication metadata. AbaQuant uses the canonical white-background navy Q (`q_light.png`); the existing quantum-cat logo is unchanged. Trend Estimation, AwesomeFigures and Docling Math have `hide: true` in CV logo rules, suppressing images and fallback icons; retain source assets.

- **Scholarships, Putnam and Skills alignment:** Keep both 40% academic scholarships as separate Honours and Awards entries, no scholarship bullets under Education. Preserve the degree date ranges as source defaults (not independently verified award tenure). Include the owner-reported selection among 10 UDLAP students for the 2024 inaugural Mexican Putnam cohort as a selection honour, not a Putnam competition ranking; retain participation in 2024/2025 separately. Display Honours and Awards across templates with stable Awards slug. Group Microsoft 365 app names, shorten long category labels, retain all prior skill concepts including Mapper, and align Europass Minimal skill values/headings to the existing date-gutter axis in screen and PDF.

- **Complete master Skills inventory:** Owner requests preserving the comprehensive list for future pruning. Keep all 18 technical/methodological categories plus Languages, including prior tools and previously proposed candidates. Never remove keywords to shorten a layout without explicit instruction; use wrapping and pagination. Entries are owner-directed inventory, not independently verified certifications or proficiency. Preserve compact Microsoft grouping and all earlier honours, template and font settings. Browser regression compares every Skills row in source, all preview pages and native print flow.

- **Deployment validation:** Do not report a CV update as live solely because its PR merged. Verify the main-branch Deploy site workflow and published gh-pages output. The rendered-profile gate must preserve both degree scholarships, inaugural Putnam honour, original 2024/2025 participation, and master Skills inventory. Keep content-preservation checks synchronized with explicit owner requests; do not bypass deployment checks. PR #56 is an older conflicting print proposal and is not required for these CV updates.

- **CV deployment and latest owner requests:** Always merge authorized CV changes and trigger the existing Deploy site workflow; verify completion and published gh-pages CV HTML before calling changes live. Do not merge unrelated conflicting PRs. Both academic scholarship awards start Aug 2021 and default to May 2025 (Actuarial Science) or Dec 2026 (Data Science); their end dates follow the corresponding editable degree graduation field (omit the default expected suffix only), independently of degree start dates. Putnam extracurricular copy describes solving proof-based problems; selection in 2024/2025 remains under honours. Docling Math distinguishes implemented extraction/provenance from the intended Zotero-style research library and RAG workflow. Keep all full Skills rows and explicit short_values as a reversible Short skills/Full skills view filter, including languages in both; reset restores full. No skill inventory deletion.

- **Honours order and locations:** Separate Putnam selection honours lead Honours and Awards, dated Dec 2024 and Dec 2025, followed by Actuarial Science and Data Science scholarships. All four show Puebla, Mexico. Preserve linked editable scholarship end dates and the other four honours. Verify deployment after merging.

- **Putnam honour wording:** Use a separate Selected Representative record and year-specific top-ten university-selection bullet for 2024 and 2025. Only 2024 uses the inaugural Mexican cohort title suffix. Omit event links in both honours; preserve competition activity links, Puebla location, and scholarship order. Synchronize validation and deploy.

- **OIMU participation:** Include the owner-reported December 2026 XXIX Olimpiada Iberoamericana de Matemática Universitaria under Selected Extracurricular Activities as Competitor, not an award or placement. The December 7 edition and coordinating societies are confirmed by https://www.fcfm.uanl.mx/noticias/la-facultad-es-sede-de-la-xxix-olimpiada-iberoamericana-de-matematica-universitaria/. Do not infer the owner's venue or result. Preserve all other entries, merge authorized changes and verify deployment.

- **December 2026 CSDA manuscript:** The owner reports "Spectral algorithms for smoothness-indexed penalized least-squares selection" under review at Elsevier CSDA. First/corresponding author Heriberto Espino-Montelongo, coauthor Daniela Cortés-Toto. Preserve original 12-page PDF SHA-256 abe207ca4cd70b858868f88590e3f20536ac2062eeca8661b6359eb846bf8c58. Visible Papers counts now 4 submitted, 3 published/writing, 4 notes, 4 internal. CV Manuscripts has five records (one published, four pending). Preserve the hidden earlier PLS drafts and all existing manuscripts. Use the actual Figure 1 reproducibility PNG, not an invented image. Do not claim acceptance, DOI, measured runtime superiority or certified numerical global optimum. The uploaded version contains pending declaration text; do not silently edit it. Always deploy and verify.

- **Mathematics Learning Center (owner correction, 2026-12-11):** Keep two consecutive CV records: `Lead Research Data Scientist` (Aug 2026 — Present) and `Research Data Scientist` (Aug 2025 — Jul 2026), both at UDLAP. Preserve all six existing highlights across the two roles. The three leadership/communication/decision-support highlights are provisionally assigned to the lead role and the three technical highlights to the earlier role; revise this allocation if the owner supplies more precise chronology. The shared YAML drives all templates; keep rendered profile and browser assertions synchronized.

- **Official mathematics contest names:** Display the full official titles for Putnam and OMUM in Selected Extracurricular Activities; do not replace them with generic subject subtitles. Preserve OIMU, original dates, organizations, descriptions and honours. MAA and CIMAT edition links identify the events, not personal results. Verify deployment.

## 2026-12-10 — Shared degree-date defaults and adjustable Europass date margin

- The canonical Education defaults in `_data/cv.yml` are **Aug 2021 — Dec 2026** for both Data Science and Actuarial Science, without an expected qualifier. Keep `scripts/verify-public-profile.mjs`, `test/style_contract.js`, and the Playwright date assertions synchronized with both values.
- The existing graduation editor remains the only editor for degree start/end text. The separate **Adjust date margin** button controls only the date/location gutter; it is not a second graduation editor.
- The date-margin slider ranges from −8 mm to +8 mm, defaults to 0 mm, and is enabled only for Academic Europass Minimal. Negative values move the metadata block left; positive values move it right. Persist only in the current browser under `cv-date-horizontal-offset-v1`; reset removes the key.
- CSS variable `--cv-date-horizontal-offset` moves only `.cv-meta`. Preserve the main entry text alignment, section headings, and the header's left-aligned name/contact/profile column to the right of the date/location gutter. The offset must be identical in reading, A4/Letter paper preview, and native print.
- The broken-link-site and accessibility workflows use the same pinned runner/runtime as deployment: Ubuntu 24.04 and Ruby 3.3.5. Do not pair Ruby 3.2.2 with `ubuntu-latest`, whose current runner image no longer provides that old patch release.

## 2026-12-10 — Academic Europass Minimal shared text-column boundary

- Dates and locations are right-aligned. The existing date offset moves only metadata.
- The **Text column position** slider (15–32%, default 20%) changes the width of the first grid column in paper preview and native print. Header, entry text, section headings, and skills use the same percentage and column gap in equal-width containers.
- Physical page margins remain unchanged and follow the ordinary Page margins preset. The new preference is stored in `cv-content-boundary-v1` and cleared by Reset options.
- Preserve the reading layout, other templates, and canonical CV data. Browser regressions check shared geometry, movement, persistence, reset, and unchanged page margins.

## 2026-12-10 — Repository branch cleanup

- The reviewed branch inventory and cleanup policy are recorded in `docs/BRANCH_CLEANUP.md`.
- `.github/workflows/prune-merged-pr-branches.yml` removes refs for merged PRs and the four explicitly reviewed superseded/orphan branches (#14, #29, #78, and `fix/web_deploy`). It preserves `main`, `gh-pages`, and every branch referenced by an open PR.
- PR #14's unique older mathematical draft, synthetic illustration, and handoff are archived under `docs/archive/` and `assets/img/portfolio/smoothness-integrated-trend-distances-pr14.svg` before its branch is pruned.
- PR #29's research-discovery material and PR #78's handwritten-trend preview generator/assets are already superseded by the current `main` versions.
- PR #56 is closed unmerged; preserve `fix/cv-print-wysiwyg-physical-sheets` because it contains a separate 21-commit, seven-file WYSIWYG print proposal that has not been reconciled with current `main`. Do not merge or delete it as part of cleanup.
- PR #107 is the open CV header-alignment follow-up on `fix/europass-minimal-header-and-graduation`. The owner confirmed that the name and contact links must align with the research-profile paragraph, to the right of the date/location gutter. Its corrected desktop/mobile CV browser suite passes. Preserve the branch while the PR is open.
- `fix/web_deploy` was an orphaned no-PR branch. Its historical Sphinx dependency list is archived in `docs/archive/requirements-fix-web-deploy.txt` before the branch is pruned.
- `archive/fix-web-deploy-legacy` is an intentional archival ref pointing to original commit `7cf2779bb26583b0f79ce48378c16d03777baea5`. Preserve it; the same Sphinx dependency list is also copied to `docs/archive/requirements-fix-web-deploy.txt`.

## 2026-12-11 — Shared date/text positioning and entry ordering

- The fine-tune offset changes the shared grid column width, not a metadata-only transform. The percentage slider and millimetre offset compose; page margins remain independent.
- Individual entries can be reordered within their own sections with drag handles or keyboard-accessible arrows. Reordering selects grouped mode and saves only browser-local order in `cv-entry-order-v1`. Reset restores canonical YAML order.
- Published education dates are Dec 2022 — Dec 2026 (Data Science) and Aug 2021 — May 2025 (Actuarial Science). The already linked scholarship end follows each degree; scholarship starts remain Aug 2021. Keep explicit nondefault saved date overrides.

- **DataCamp CV display (2026-12-11):** All three independent DataCamp courses have the owner-supplied Nov 2025 date. Omit their visible credential IDs in the CV while retaining certificate links and catalog verification metadata. Other credentials are unchanged.

## 2026-12-13 — Hyperplane sweep Max-Cut working manuscript

Owner supplied the 21-page blinded Elsevier-format draft and requested publication on the portfolio and CV, not a claim of editorial submission. Source Git blob `3b055bc2fe9db2c5bf0df581428900ffb9e79da7` matches the uploaded bytes exactly at maxkcut commit `a331a3a1713723b7c408d1d15bbaa09675dc09ef`. The website PDF `papers/hyperplane-sweep-rounding-max-cut.pdf` has 20 visible pages: the standalone highlights page is removed from the PDF page tree by an incremental update, retaining the original anonymous byline and all numbered pages. All 20 retained pages were rendered and compared pixel-for-pixel; SHA-256 is `60ebaf338db4ec4b2a46039a67b271d16bf330c02700a2ebc686d7701888ee67`. Figure 1 is copied from the same repository snapshot. CV role Author does not establish byline order; no journal submission, acceptance or publication is asserted. Papers counts: 4 submitted, 3 published/writing, 5 working manuscripts/notes/tutorials, 4 internal. CV Manuscripts: 6 records, one published, four pending and one working manuscript. Preserve existing submissions and other CV entries. Rendered archive/profile and source/browser tests are updated.

## 2026-12-13 — Max-Cut review status and first authorship (supersedes earlier same-day status)

The owner confirms that Hyperplane sweep rounding for the maximum cut problem is **Under Review** at Elsevier Applied Soft Computing in Dec 2026 and that Heriberto Espino-Montelongo is first author. Move the record from working drafts into Submitted Manuscripts; CV role First Author. Papers counts: 5 submitted, 3 published/writing, 4 research notes, 4 internal. CV Manuscripts: one published and five pending. Preserve the anonymous PDF unchanged, the original convergence figure and provenance, and do not infer coauthors, corresponding authorship, acceptance or DOI. Keep source and rendered checks synchronized and redeploy.
