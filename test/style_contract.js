const fs = require("node:fs");
const path = require("node:path");

const root = process.cwd();

const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");
const exists = (relPath) => fs.existsSync(path.join(root, relPath));
const normalizeWhitespace = (value) => value.replace(/\s+/g, " ").trim();
const extractSection = (source, heading, nextHeading) => {
  const marker = `    ${heading}:`;
  const start = source.indexOf(marker);
  if (start < 0) return "";
  const end = source.indexOf(`\n    ${nextHeading}:`, start + marker.length);
  return source.slice(start, end < 0 ? undefined : end);
};
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const listFiles = (relPath) => {
  if (!exists(relPath)) return [];

  return fs.readdirSync(path.join(root, relPath), { withFileTypes: true }).flatMap((entry) => {
    const childPath = path.posix.join(relPath, entry.name);
    return entry.isDirectory() ? listFiles(childPath) : [childPath];
  });
};

const failures = [];

const packageJson = JSON.parse(read("package.json"));
const scripts = packageJson.scripts || {};
for (const forbiddenScript of ["build:css", "build:tailwind", "build:tailwind:watch"]) {
  if (Object.prototype.hasOwnProperty.call(scripts, forbiddenScript)) {
    failures.push(`Starter package.json must not define \`${forbiddenScript}\`; build ownership belongs to gem repos.`);
  }
}

const config = read("_config.yml");
if (!/^\s*theme:\s*al_folio_core\s*$/m.test(config)) {
  failures.push("`_config.yml` must keep `theme: al_folio_core` for thin-starter wiring.");
}
if (!/^\s*-\s*al_folio_core\s*$/m.test(config)) {
  failures.push("`_config.yml` plugins must include `al_folio_core`.");
}
if (!/^\s*-\s*al_folio_distill\s*$/m.test(config)) {
  failures.push("`_config.yml` plugins must include `al_folio_distill` (distill is plugin-owned).");
}
if (!/^\s*-\s*al_cookie\s*$/m.test(config)) {
  failures.push("`_config.yml` plugins must include `al_cookie` (cookie consent is plugin-owned).");
}
if (!/^\s*-\s*al_icons\s*$/m.test(config)) {
  failures.push("`_config.yml` plugins must include `al_icons` (icon runtime is plugin-owned).");
}
if (!/^\s*-\s*al_math\s*$/m.test(config)) {
  failures.push("`_config.yml` plugins must include `al_math` when math features are enabled.");
}

for (const libraryKey of ["fontawesome", "academicons", "scholar-icons"]) {
  if (!new RegExp(`^\\s{2}${escapeRegExp(libraryKey)}:\\s*$`, "m").test(config)) {
    failures.push(`\`_config.yml\` must define \`third_party_libraries.${libraryKey}\` for al_icons runtime wiring.`);
    continue;
  }
  if (!new RegExp(`^\\s{2}${escapeRegExp(libraryKey)}:[\\s\\S]*?^\\s{4}integrity:\\s*$[\\s\\S]*?^\\s{6}css:\\s*\"sha`, "m").test(config)) {
    failures.push(`\`_config.yml\` should define an SRI hash for \`third_party_libraries.${libraryKey}.integrity.css\`.`);
  }
}

for (const libraryKey of ["tikzjax", "tocbot"]) {
  if (!new RegExp(`^\\s{2}${escapeRegExp(libraryKey)}:\\s*$`, "m").test(config)) {
    failures.push(`\`_config.yml\` must define \`third_party_libraries.${libraryKey}\` for v1 runtime contracts.`);
  }
}

const gemfile = read("Gemfile");
if (!/gem 'al_math', '= 1\.0\.1'/.test(gemfile)) {
  failures.push("`Gemfile` should pin `al_math` to released version `1.0.1`.");
}
if (/gem 'al_math',\s*:git =>/.test(gemfile)) {
  failures.push("`Gemfile` must not use git-branch pin for `al_math`; use released gem version.");
}

// This personalized site intentionally owns a small, explicit set of local theme
// overrides. Keep the allowlist narrow so copied core runtime files still fail CI.
const allowedLocalOverrides = new Set([
  "_includes/cv/render.liquid",
  "_includes/header.liquid",
  "_includes/portfolio/card.liquid",
  "_includes/portfolio/section.liquid",
  "_layouts/portfolio-item.liquid",
  "_layouts/redirect.liquid",
  "_sass/_academic-theme.scss",
  "_sass/_cv.scss",
  "_sass/_portfolio.scss",
]);

for (const overrideRoot of ["_includes", "_layouts", "_sass"]) {
  for (const localFile of listFiles(overrideRoot)) {
    if (!allowedLocalOverrides.has(localFile)) {
      failures.push(
        `Unreviewed local theme override \`${localFile}\`; add it to the site override allowlist after review or move shared runtime work to its owning gem.`
      );
    }
  }
}

for (const forbiddenPath of ["_scripts", "assets/tailwind", "tailwind.config.js", "assets/webfonts"]) {
  if (exists(forbiddenPath)) {
    failures.push(`Starter must not own core component path \`${forbiddenPath}\`; move ownership to the corresponding gem.`);
  }
}

for (const forbiddenGlobPath of [
  "assets/fonts/academicons.woff",
  "assets/fonts/academicons.ttf",
  "assets/fonts/scholar-icons.woff",
  "assets/fonts/scholar-icons.ttf",
]) {
  if (exists(forbiddenGlobPath)) {
    failures.push(`Starter must not own icon runtime artifact \`${forbiddenGlobPath}\`; icon ownership belongs to al_icons.`);
  }
}

for (const requiredPath of ["test/visual", "test/integration_plugin_toggles.sh", "test/integration_distill.sh"]) {
  if (!exists(requiredPath)) {
    failures.push(`Starter integration/visual contract missing required path: \`${requiredPath}\`.`);
  }
}

// Preserve runtime-selected CV themes after PurgeCSS builds the public site.
if (!read("purgecss.config.js").includes("greedy: [/cv-/]")) {
  failures.push("PurgeCSS must retain dynamic CV template and preview selectors.");
}

// Every named CV organization should have a logo unless it lacks a reliably
// attributable public mark. Reuse the pre-existing certificate issuer source.
if (exists("_data/cv_organization_logos.yml")) {
  const logos = read("_data/cv_organization_logos.yml");
  const existingIssuers = read("_data/credential_issuers.yml");
  const cvSource = read("_data/cv.yml");
  const logoRules = [...logos.matchAll(/^- match: "([^"]+)"\s*$/gm)].map((result) => result[1]);
  if (new Set(logoRules).size !== logoRules.length) {
    failures.push("CV organization logo registry has duplicate match rules.");
  }
  const issuerKeys = new Set([...existingIssuers.matchAll(/^([a-z0-9-]+):\s*$/gm)].map((result) => result[1]));
  for (const result of logos.matchAll(/^  issuer_key: ([a-z0-9-]+)\s*$/gm)) {
    if (!issuerKeys.has(result[1])) {
      failures.push("CV organization logo registry references missing issuer key " + result[1]);
    }
  }
  const unbranded = new Set([
    "Data Scientist",
    "Independent research software",
    "Kaxa Nuk",
    "Open-source Python library",
    "Paletas Loreto",
    "Research draft",
    "Model of United Nations Third Edition · WHO · Colegio Loyola",
    "Un Acercamiento al Análisis Topológico de Datos · Benemérita Universidad Autónoma de Puebla",
    "Fideicomisos Instituidos en Relación con la Agricultura",
  ]);
  const sourceNames = [...cvSource.matchAll(/\b(?:organization|institution):\s*(?:"([^"\n]+)"|([^,\n}]+))/gm)].map((match) =>
    (match[1] || match[2]).trim()
  );
  for (const name of new Set(sourceNames)) {
    if (!unbranded.has(name) && !logoRules.some((part) => name.toLowerCase().includes(part))) {
      failures.push("Missing CV organization logo mapping for " + name);
    }
  }
  if (!read("_includes/cv/render.liquid").includes("site.data.cv_organization_logos")) {
    failures.push("CV must resolve its organization logo registry.");
  }
  if (!read("assets/js/cv-customize.js").includes('image.addEventListener("load"')) {
    failures.push("CV must retain failed-image fallback logic.");
  }
  if (!read("_sass/_cv.scss").includes('data-cv-show-icons="false"] .cv-org-symbol')) {
    failures.push("CV print icon toggle must hide organization logos.");
  }
} else {
  failures.push("The public CV must include the organization logo registry.");
}

// CV must remain present, keyboard-accessible and printable, without a new
// plugin-owned theme override or a server-side PDF compilation dependency.
if (exists("_pages/cv.md")) {
  const cvPage = read("_pages/cv.md");
  const cvRenderer = read("_includes/cv/render.liquid");
  const cvScript = read("assets/js/cv-customize.js");
  const cvStyles = read("_sass/_cv.scss");
  // Structural contracts should not depend on Prettier line wrapping.
  const cvRendererNormalized = normalizeWhitespace(cvRenderer);
  const cvScriptNormalized = normalizeWhitespace(cvScript);
  const cvStylesNormalized = normalizeWhitespace(cvStyles);
  if (/^published:\s*false\s*$/m.test(cvPage)) failures.push("The CV page should remain public.");
  for (const id of [
    "cv-order",
    "cv-phone",
    "cv-template",
    "cv-font",
    "cv-paper",
    "cv-density",
    "cv-palette",
    "cv-custom-accent",
    "cv-preview",
    "cv-print-urls",
    "cv-print-options",
    "cv-entry-picker",
    "cv-short-cv",
    "cv-description-picker",
    "cv-description-options",
    "cv-entry-search",
    "cv-entry-options",
    "cv-entries-all",
    "cv-entries-none",
    "cv-text-size",
    "cv-page-margin",
    "cv-reset",
    "cv-timeline",
  ]) {
    if (!cvRenderer.includes('id="' + id + '"')) failures.push("CV is missing print/sort control: " + id);
  }
  if (!cvRenderer.includes("data-cv-date=") || !cvRenderer.includes("data-cv-section-toggle=")) {
    failures.push("CV renderer must expose dates and selectable sections.");
  }
  if (!cvScript.includes("beforeprint") || !cvScript.includes("afterprint") || !cvScript.includes("parseStartDate")) {
    failures.push("Browser-based PDF printing and chronology handlers are missing.");
  }
  if (
    !cvRenderer.includes('id="cv-print"') ||
    !cvRenderer.includes('class="cv-actions"') ||
    !cvScript.includes('printButton.addEventListener("click"') ||
    !cvScript.includes("window.print()") ||
    !cvStyles.includes(".cv-page .cv-intro h1.post-title")
  ) {
    failures.push("The Display menu must offer Print / Save PDF and keep the large bold CV name.");
  }
  // A button placed after the 92-entry picker is technically present but
  // undiscoverable in a scrollable panel. Keep it first AND sticky.
  const printAt = cvRenderer.indexOf('id="cv-print"');
  const formAt = cvRenderer.indexOf('id="cv-order"');
  if (
    printAt < 0 ||
    formAt < 0 ||
    printAt > formAt ||
    (cvRenderer.match(/id="cv-print"/g) || []).length !== 1 ||
    !cvRenderer.includes('class="cv-actions cv-print-menu-action"') ||
    !cvStyles.includes(".cv-page #cv-settings-panel .cv-print-menu-action") ||
    !cvStyles.includes("position: sticky;") ||
    !cvRenderer.includes("cv-customize.js' | relative_url }}?v={{ site.time | date: '%s' }}")
  ) {
    failures.push("CV Print button must be singular, sticky and first in the Display menu, with fresh deployed JS.");
  }
  if (
    cvRenderer.includes('<p class="cv-eyebrow">Curriculum vitae</p>') ||
    !cvStyles.includes("font-weight: 800 !important") ||
    !cvStyles.includes("font-size: 20pt !important")
  ) {
    failures.push("CV must start with the larger bold name, not the redundant eyebrow heading.");
  }
  if (
    !cvScript.includes("rasterizePrintGraphics") ||
    !cvScript.includes("context.drawImage(img, 0, 0, canvas.width, canvas.height)") ||
    !cvScript.includes("img.replaceWith(canvas)") ||
    !cvScript.includes("restorePrintGraphics") ||
    !cvScript.includes("printGraphics") ||
    !cvScript.includes("960 / Math.max(box.width, box.height)")
  ) {
    failures.push("Print must rasterize SVG graphics at bounded resolution and restore source images.");
  }
  if (!cvRenderer.includes('data-cv-print-toggle="icons"') || !cvRenderer.includes('data-cv-print-toggle="highlights"')) {
    failures.push("CV print display options must include icons and highlights.");
  }
  if (!cvScript.includes("entryControls") || !cvScript.includes("item.included") || !cvScript.includes("pageMargins")) {
    failures.push("CV per-entry selection and margin handling are missing.");
  }
  if (!cvStyles.includes('data-cv-included="false"') || !cvStyles.includes('data-cv-show-icons="false"')) {
    failures.push("CV hidden item and icon selectors are missing.");
  }
  if (
    !cvRenderer.includes('<option value="europass">') ||
    !cvScript.includes('europass: "#2176ac"') ||
    !cvStyles.includes('data-cv-template="europass"')
  ) {
    failures.push("The Europass-inspired CV style must be selectable and styled.");
  }
  if (!cvScript.includes("europassLabels") || !cvScript.includes("updateSectionTitles")) {
    failures.push("Europass headings must adapt when switching templates.");
  }
  if (!cvRenderer.includes('id="cv-paged-preview"') || !cvScript.includes("renderPagedPreview") || !cvStyles.includes("cv-preview-sheet")) {
    failures.push("The CV preview must present separate numbered paper sheets.");
  }
  if (
    cvScript.includes("--cv-print-top-balance") ||
    cvScript.includes("let topBalance") ||
    cvStyles.includes("padding-top: var(--cv-print-top-balance") ||
    !cvStyles.includes(".cv-page .cv-preview-paper-body a:visited") ||
    !cvStyles.includes("font-size: inherit !important;") ||
    !cvStyles.includes("text-decoration: none !important;")
  ) {
    failures.push("CV paper preview and PDFs must top-align the name and preserve uniform, undecorated link typography.");
  }
  if (
    !cvStyles.includes("width: var(--cv-paper-width);") ||
    !cvStyles.includes("min-width: var(--cv-paper-width);") ||
    !cvStyles.includes('.cv-page[data-cv-template="harvard"] .cv-preview-paper-body .cv-entry-heading') ||
    !cvStyles.includes("grid-template-columns: minmax(0, 1fr) minmax(0, 31%);") ||
    !cvStyles.includes('.cv-page[data-cv-template="harvard"] .cv-entry-heading .cv-meta')
  ) {
    failures.push("Harvard paper preview must retain physical paper width and a bounded city/date column.");
  }
  if (
    !cvScript.includes("europassOrder") ||
    !cvScript.includes("orderedSections()") ||
    !cvScript.includes("syncSectionOrder()") ||
    !cvScript.includes("const orderPresets = { original: defaultSectionIds, europass: europassSectionIds };") ||
    !cvScript.includes("(customSectionIds || defaultSectionIds).map(") ||
    !cvRenderer.includes('data-cv-order-preset="original"') ||
    !cvRenderer.includes('data-cv-order-preset="europass"') ||
    !cvScript.includes("sectionContainer.appendChild(section)") ||
    !cvRenderer.includes('class="cv-language-skills"') ||
    !cvRenderer.includes("cv.sections.Languages") ||
    !cvStyles.includes('.cv-page[data-cv-template="europass"] .cv-entry-heading {') ||
    !cvStyles.includes("display: contents;") ||
    !cvStyles.includes('.cv-page[data-cv-template="europass"] .cv-entry-heading .cv-meta')
  ) {
    failures.push("CV ordering presets must be independent of templates; Europass must keep dates left of entries and honest language data.");
  }
  if (
    !cvRenderer.includes("language.values | escape") ||
    !cvScriptNormalized.includes('"Professional Experience", "Programming Experience", "Academic Experience"') ||
    !cvScriptNormalized.includes('"Education", "Credentials", "Schools"') ||
    cvScript.includes('"Volunteering",')
  ) {
    failures.push("The optional Europass order must prioritize work before education and preserve reported overall language levels.");
  }
  if (
    !cvStyles.includes('[data-cv-paginated="true"][data-cv-preview="paper"]') ||
    !cvScript.includes('root.dataset.cvPaginated = showing ? "true" : "false"')
  ) {
    failures.push("The CV must remain readable without JavaScript.");
  }
  if (
    !cvRenderer.includes('id="cv-panel-toggle"') ||
    !cvRenderer.includes('id="cv-settings-panel"') ||
    !cvScript.includes("setPanelOpen") ||
    !cvStyles.includes(".cv-controls-column")
  ) {
    failures.push("The CV must offer a collapsible, accessible settings panel.");
  }
  // Shortcuts are anchored next to the name, not fixed to the viewport.
  // All CV sections disclose without JavaScript, and browser-local order is
  // distinct from the canonical YAML (also used for print/paper previews).
  if (
    !cvRenderer.includes('id="cv-section-order-list"') ||
    !cvRenderer.includes("data-cv-order-item=") ||
    !cvRenderer.includes('data-cv-move="up"') ||
    !cvRenderer.includes('draggable="true"') ||
    !cvRenderer.includes('<details class="cv-details" open>') ||
    cvRenderer.includes("{% if expandable %}")
  ) {
    failures.push("Every CV section must be a disclosure, with section-order controls.");
  }
  if (
    !cvScript.includes("sectionOrderStorageKey") ||
    !cvScript.includes('row.addEventListener("dragstart"') ||
    !cvScript.includes("renderSectionOrderControls()") ||
    !cvScript.includes("customSectionIds = null")
  ) {
    failures.push("Section order must support drag/drop, keyboard-accessible moves and reset.");
  }
  if (!cvStyles.includes(".cv-page .cv-section-order-item") || !cvStyles.includes(".cv-page #cv-sections .cv-details > summary")) {
    failures.push("CV sortable section controls and disclosures must remain styled.");
  }
  // Default presentation is Academic Europass Minimal, with the settings chevron on
  // the right side of the owner's name and no persistent sidebar.
  if (
    !cvRendererNormalized.includes('data-cv-template="europass-minimal" data-cv-font="site"') ||
    !cvRendererNormalized.includes('<option value="europass-minimal" selected>Europass Minimal · academic</option>') ||
    !cvScript.includes('controls.template.value = "europass-minimal";') ||
    !cvScriptNormalized.includes('chevron.classList.toggle("fa-chevron-left", !open)') ||
    !cvScriptNormalized.includes('chevron.classList.toggle("fa-chevron-right", open)')
  ) {
    failures.push("Academic Europass Minimal must be the initial and reset view, with a right-side toggle.");
  }
  // Independent scientific research is a genuine source-linked role, not a
  // fabricated university appointment. Keep the five library names in the
  // professional summary and their individually attributed software records.
  {
    const experienceSource = read("_data/cv.yml");
    const professional = experienceSource.split("    Professional Experience:")[1]?.split("    Manuscripts:")[0] || "";
    const firstRole = "      - name: Independent Researcher & Scientific Software Developer";
    const independent = professional.split(firstRole)[1]?.split("\n      - name: ")[0] || "";
    const packages = ["TrendEstimation", "AbaQuant", "ProximityGraphs", "Docling Math", "AwesomeFigures"];
    const programRecords = experienceSource.split("    Programming Experience:")[1]?.split("    Academic Experience:")[0] || "";
    if (
      !professional.trimStart().startsWith(firstRole.trim()) ||
      !independent.includes('role: "Independent Researcher"') ||
      !independent.includes('subtitle: "Scientific Software Developer"') ||
      !independent.includes('date: "Aug 2024 — Present"') ||
      !independent.includes("https://heri-espino.github.io/papers/") ||
      !independent.includes("https://github.com/heri-espino") ||
      !independent.includes("Areas: Stochastic/computational geometry, ML interpretability, quant finance.") ||
      !independent.includes("Publication: Elsevier Computational Geometry; five other journal submissions.") ||
      !independent.includes("Ongoing: TrendEstimation (penalized least squares) and Max-Cut/Max-k-Cut SDP.") ||
      !independent.includes("Software: Built AbaQuant; co-maintained ProximityGraphs and SDP workflows.") ||
      !independent.includes("Tooling: Docling Math (PDF processing) and AwesomeFigures (visualization).") ||
      !independent.includes("Writing: La Catarina publication and interactive ProximityGraphs author draft.") ||
      !independent.includes("Reproducibility: Python, Git, tests, CI; selected PyPI and Zenodo DOI releases.") ||
      !independent.includes("Coordination: Convened meetings, reports, presentations, progress and feedback.") ||
      packages.some((name) => !independent.includes(name)) ||
      packages.some((name) => !programRecords.includes("organization: " + (name === "TrendEstimation" ? "Trend Estimation" : name))) ||
      independent.includes("\n        organization:") ||
      independent.includes("\n        institution:") ||
      independent.includes("\n        context:")
    ) {
      failures.push(
        "Independent research must lead Professional Experience, credit five software libraries, one journal publication and five pending submissions."
      );
    }
    const bulletStrings = [...independent.matchAll(/^          - "([^"]+)"$/gm)].map((match) => match[1]);
    const expectedLabels = ["Areas:", "Publication:", "Ongoing:", "Software:", "Tooling:", "Writing:", "Reproducibility:", "Coordination:"];
    if (
      bulletStrings.length !== expectedLabels.length ||
      bulletStrings.some((bullet, i) => !bullet.startsWith(expectedLabels[i]) || bullet.length > 80) ||
      cvRenderer.includes("cv-highlight-detailed") ||
      cvRenderer.includes("cv-highlight-condensed") ||
      !cvRenderer.includes("<li>{{ item | escape }}</li>") ||
      cvStyles.includes(".cv-highlight-condensed")
    ) {
      failures.push("Reading CV and printed CV must share eight distinct, <=80-character research bullets.");
    }
  }
  // Introductory research motivation must be substantive and printable:
  // the generic site post-description is intentionally removed from paper pages,
  // but the CV's separate source-backed research profile must survive cloning.
  const cvContent = read("_data/cv.yml");
  if (
    !cvContent.includes("profile: >-") ||
    !cvContent.includes("mathematical theory") ||
    !cvContent.includes("statistical and") ||
    !cvContent.includes("optimization models") ||
    !cvContent.includes("reproducible experiments") ||
    !cvContent.includes("informed decisions") ||
    !cvContent.includes("scientific writing, visualization, and presentations") ||
    !cvRenderer.includes('<p class="cv-research-profile">{{ cv.profile | escape }}</p>') ||
    !cvStyles.includes(".cv-page .cv-research-profile") ||
    !cvStyles.includes(".cv-page .cv-preview-paper-body .cv-research-profile") ||
    !cvStyles.includes("@media print")
  ) {
    failures.push("The concise research motivation must appear as safe, consistent CV text in screen and PDF.");
  }
  if (
    !cvRenderer.includes('class="cv-contact-phone" hidden') ||
    !cvRendererNormalized.includes('type="tel" id="cv-phone" autocomplete="off"') ||
    !cvScript.includes("phoneContact.textContent = number;") ||
    !cvScript.includes("phoneContact.hidden = number.length === 0;") ||
    !cvScript.includes('phoneInput.addEventListener("input"') ||
    !cvScript.includes('phoneInput.value = "";')
  ) {
    failures.push("The optional phone must start hidden, be editable as plain text, and reset.");
  }
  // Research-profile edits are local, arbitrary plain text and must survive
  // reloading and paper/print cloning without modifying the YAML default.
  if (
    !cvRenderer.includes('id="cv-profile-editor"') ||
    !cvRenderer.includes('id="cv-profile-text"') ||
    !cvRenderer.includes('rows="6"') ||
    !cvRenderer.includes('<textarea id="cv-profile-text"') ||
    !cvRenderer.includes("{{ cv.profile | escape }}</textarea>") ||
    !cvScript.includes('const profileStorageKey = "cv-profile-text-v1";') ||
    !cvScript.includes("window.localStorage.getItem(profileStorageKey)") ||
    !cvScript.includes("profileParagraph.textContent = profileInput.value;") ||
    !cvScript.includes('profileInput.addEventListener("input"') ||
    !cvScript.includes("window.localStorage.setItem(profileStorageKey, profileInput.value)") ||
    !cvScript.includes("profileInput.value = profileInput.defaultValue;") ||
    !cvScript.includes("window.localStorage.removeItem(profileStorageKey)") ||
    !cvStyles.includes(".cv-profile-editor textarea") ||
    !cvStyles.includes("white-space: pre-wrap;")
  ) {
    failures.push("The profile editor must use textContent, persist browser-local multiline text, and reset without touching source YAML.");
  }
  // Free-text enrollment and graduation fields are per-degree preferences.
  // Browser changes do not alter the published YAML or original sort keys.
  // Preserve old cv-graduation-text-v1 completion overrides when upgrading.
  if (
    !cvRendererNormalized.includes('id="cv-graduation-editor"') ||
    !cvRendererNormalized.includes('<fieldset class="cv-graduation-degree">') ||
    !cvRendererNormalized.includes('data-cv-graduation-start-input="{{ degree.subtitle | slugify }}"') ||
    !cvRendererNormalized.includes('data-cv-graduation-input="{{ degree.subtitle | slugify }}"') ||
    !cvRendererNormalized.includes('data-cv-graduation-key="{{ entry.subtitle | slugify }}"') ||
    !cvRendererNormalized.includes("degree.date | split: ' — ' | first | escape") ||
    !cvRendererNormalized.includes("degree.date | split: ' — ' | last | escape") ||
    !cvScriptNormalized.includes('const graduationStorageKey = "cv-graduation-text-v1";') ||
    !cvScriptNormalized.includes('const graduationStartStorageKey = "cv-graduation-start-text-v1";') ||
    !cvScriptNormalized.includes('restoreDegreeDates(graduationInputs, graduationStorageKey, "cvGraduationInput")') ||
    !cvScriptNormalized.includes('restoreDegreeDates(graduationStartInputs, graduationStartStorageKey, "cvGraduationStartInput")') ||
    !cvScriptNormalized.includes('graduationInputs.forEach((input) => input.addEventListener("input", onDegreeDateInput))') ||
    !cvScriptNormalized.includes('graduationStartInputs.forEach((input) => input.addEventListener("input", onDegreeDateInput))') ||
    !cvScriptNormalized.includes("span.textContent = [startDate, input.value].filter(") ||
    !cvScriptNormalized.includes("graduationInputs.forEach((input) => { input.value = input.defaultValue; });") ||
    !cvScriptNormalized.includes("graduationStartInputs.forEach((input) => { input.value = input.defaultValue; });") ||
    !cvScriptNormalized.includes("window.localStorage.removeItem(graduationStartStorageKey)") ||
    !cvStyles.includes('.cv-graduation-fields input[type="text"]') ||
    !cvStyles.includes(".cv-graduation-date-pair {")
  ) {
    failures.push("The CV must edit both degree dates, retain legacy completion preferences, and reset browser-local values safely.");
  }
  // The owner-selected CV display ranges are canonical YAML defaults;
  // browser-local edits remain independent presentation preferences.
  const educationSource = read("_data/cv.yml").split("    Education:")[1]?.split("    Professional Experience:")[0] || "";
  if (!educationSource.includes("date: Dec 2022 — Dec 2026") || !educationSource.includes("date: Aug 2021 — May 2025")) {
    failures.push("Degree records must use the owner-selected published dates.");
  }
  // Three manuscripts remain under editorial consideration; the Elsevier journal
  // article is now explicitly published, not a pending submission.
  // lectures or tutorials as journal submissions to fill the new category.
  const cvSource = read("_data/cv.yml");
  const cvSectionHeads = [...cvSource.matchAll(/^    (\S[^:\n]*):\s*$/gm)].map((match) => match[1]);
  const profIndex = cvSectionHeads.indexOf("Professional Experience");
  if (
    cvSectionHeads[profIndex + 1] !== "Manuscripts" ||
    cvSectionHeads[profIndex + 2] !== "Completed Research" ||
    cvSectionHeads[profIndex + 3] !== "Working Drafts & Notes" ||
    cvSectionHeads.includes("Submitted Manuscripts") ||
    cvSectionHeads.includes("Research") ||
    cvSectionHeads.includes("Research Drafts") ||
    cvSectionHeads.includes("Volunteering") ||
    !exists("_data/cv_archived.yml") ||
    !cvScript.includes('const sectionOrderStorageKey = "cv-section-order-v3";')
  ) {
    failures.push("The CV must present Manuscripts (published and pending) before Completed Research and Working Drafts.");
  }
  if (
    !cvScript.includes('window.matchMedia("(prefers-reduced-motion: reduce)")') ||
    !cvScript.includes("detail.animate(") ||
    !cvScript.includes("event.preventDefault()") ||
    !cvStyles.includes("@keyframes cv-section-enter") ||
    !cvStyles.includes("@media (prefers-reduced-motion: reduce)") ||
    !cvStyles.includes('cv-details[data-cv-interaction="closing"]')
  ) {
    failures.push("CV disclosures require animated open/close plus reduced-motion and print fallbacks.");
  }
  if (!cvScript.includes('const entryOrderStorageKey = "cv-entry-order-v1";') || !cvScript.includes("syncEntryOrder(section)")) {
    failures.push("Individual entry ordering must update the original document and persist locally.");
  }
  // Closing settings must free the entire CV width, with no reserved rail.
  const nameAnchored = cvStyles.split("/* CV controls belong to the name/header, NOT the viewport.")[1] || "";
  if (
    !nameAnchored.includes('.cv-page[data-cv-tools="closed"] .cv-workspace') ||
    !nameAnchored.includes("display: block;") ||
    !nameAnchored.includes("grid-template-columns: none;") ||
    !nameAnchored.includes("position: relative;") ||
    !nameAnchored.includes('.cv-page[data-cv-preview="reading"] .cv-intro') ||
    !nameAnchored.includes("padding-right: 3.45rem;") ||
    !nameAnchored.includes("right: 0;") ||
    !nameAnchored.includes("left: auto;") ||
    !nameAnchored.includes("position: absolute;") ||
    !nameAnchored.includes(".cv-page #cv-settings-panel:not([hidden])") ||
    !nameAnchored.includes("overflow-y: auto;") ||
    nameAnchored.includes("position: fixed;")
  ) {
    failures.push("Name-anchored CV controls must not float with the viewport or reserve a left gutter.");
  }
  if (!cvRenderer.includes('id="cv-panel-toggle"') || !cvRenderer.includes('class="cv-controls-toolbar"') || !cvStyles.includes("@media print")) {
    failures.push("The settings chevron must stay beside the name and be hidden in browser printing.");
  }
  if (!read("_data/cv.yml").includes("https://github.com/trendestimation/trendestimation")) {
    failures.push("Programming experience should link the canonical trendestimation library.");
  }
  if (!cvRenderer.includes('data-cv-preview="reading"') || !cvScript.includes('setPreview("reading")')) {
    failures.push("The CV must start in full-width reading mode.");
  }
  if (!cvRenderer.includes('id="cv-markers"') || !cvScript.includes("cvMarkers") || !cvStyles.includes('data-cv-markers="dashes"')) {
    failures.push("Description markers must support dashes, bullets, and no markers.");
  }
  if (!cvRenderer.includes('<option value="balanced" selected>') || !cvStyles.includes('data-cv-density="latex"')) {
    failures.push("The CV must default to balanced reading spacing while retaining LaTeX compact print styling.");
  }
  if (!cvRendererNormalized.includes('data-cv-density="balanced" data-cv-preview="reading"')) {
    failures.push("The CV page must open in balanced full-width reading mode.");
  }
  if (
    !cvScript.includes('viewDensity = { reading: "balanced", paper: "latex" }') ||
    !cvScript.includes("viewDensity[previousMode] = controls.density.value") ||
    !cvScript.includes("viewDensity[root.dataset.cvPreview] = controls.density.value")
  ) {
    failures.push("Reading and paper previews must remember their independent density choices.");
  }
  if (!cvScript.includes("root.dataset.cvDensity = viewDensity.paper;") || !cvScript.includes("screenDensityBeforePrint ?? controls.density.value")) {
    failures.push("Printing must use paper density and restore the live wide view afterward.");
  }
  if (!cvRenderer.includes('<option value="dashes" selected>') || !cvScript.includes('controls.markers.value = "dashes";')) {
    failures.push("Em dashes must remain the default in both reading and print views.");
  }
  if ((cvRenderer.match(/id="cv-density"/g) || []).length !== 1 || (cvRenderer.match(/id="cv-markers"/g) || []).length !== 1) {
    failures.push("Reading and print previews must use one shared customization menu.");
  }
  if (!cvRenderer.includes("cv-entry-role") || !cvRenderer.includes("cv-entry-name")) {
    failures.push("CV entries must display role and activity separately.");
  }
  const sourceSections = read("_data/cv.yml");
  for (const section of [
    "Professional Experience",
    "Academic Experience",
    "Selected Academic Projects",
    "Selected Extracurricular Activities",
    "Credentials",
  ]) {
    if (!sourceSections.includes("    " + section + ":")) {
      failures.push("The CV is missing LaTeX-defined section " + section);
    }
  }
  if (
    !cvRenderer.includes('data-cv-tools="closed"') ||
    !cvRenderer.includes('id="cv-settings-panel" aria-label="Customize CV" hidden') ||
    !cvRenderer.includes('aria-label="Show CV settings"') ||
    !cvRenderer.includes("fa-chevron-left") ||
    !cvScript.includes("setPanelOpen(false)")
  ) {
    failures.push("The CV must start with a collapsed, accessible chevron-only settings control.");
  }
  if (!read("_config.yml").includes("back_to_top: false")) {
    failures.push("The floating back-to-top button must be disabled in Jekyll configuration, not merely hidden by CV CSS.");
  }
  if (!cvStyles.includes("body:has(.cv-page) #back-to-top") || !cvStyles.includes("body:has(.cv-page) .back-to-top")) {
    failures.push("CV-specific CSS must also hide legacy back-to-top controls.");
  }
  // The owner's current correction supersedes the old claim that this assistant
  // merely translated someone else's slides. Keep three factual, print-safe
  // bullets for complete Beamer materials, mathematics scope and revisions.
  const academicAssistant =
    cvSource.split("      - name: Academic Assistant — Linear Algebra")[1]?.split("      - name: Analyst — Digital Marketing & Analytics")[0] || "";
  const expectedAssistantBullets = [
    "Slides: authored full-course LaTeX Beamer decks on systems of linear equations.",
    "Topics: vector spaces, linear transformations, eigenvalues, and complex numbers.",
    "Teaching: presented the slides, incorporated feedback, and revised materials.",
  ];
  const actualAssistantBullets = [...academicAssistant.matchAll(/^          - "([^"]+)"$/gm)].map((match) => match[1]);
  if (
    actualAssistantBullets.length !== 3 ||
    expectedAssistantBullets.some((bullet, i) => bullet !== actualAssistantBullets[i] || bullet.length > 80) ||
    academicAssistant.includes("translated existing LaTeX slides")
  ) {
    failures.push("Linear Algebra assistant must have three concise original Beamer, mathematics and feedback bullets.");
  }
  if (
    cvRenderer.includes("Academic Assistant in Matrix Theory Course") ||
    read("_data/cv.yml").includes("Academic Assistant in Matrix Theory Course")
  ) {
    failures.push("The redundant Matrix Theory academic assistant entry must remain removed.");
  }
  const logoSource = read("_data/cv_organization_logos.yml");
  for (const file of ["udlap-academic.webp", "udlap-orange.webp", "paletas-loreto-owner.webp", "maa-putnam.webp", "fira.webp", "kaxa-nuk.webp"]) {
    const path = "assets/img/cv-organizations/" + file;
    if (!exists(path) || !logoSource.includes("/" + path)) {
      failures.push("Missing uploaded local CV organization logo: " + path);
    }
  }
  if (
    !logoSource.includes('academic_logo: "/assets/img/cv-organizations/udlap-academic.webp"') ||
    !cvRenderer.includes("cv_logo_rule.academic_logo") ||
    !cvRenderer.includes("cv_academic_context") ||
    !cvRenderer.includes("cv_org_logo | relative_url")
  ) {
    failures.push("UDLAP academic versus nonacademic logo selection is missing.");
  }
  if (
    !exists("assets/img/cv-organizations/colegio-loyola.webp") ||
    !logoSource.includes('- match: "colegio loyola"') ||
    !logoSource.includes('logo: "/assets/img/cv-organizations/colegio-loyola.webp"')
  ) {
    failures.push("The supplied Colegio Loyola emblem must be hosted locally and mapped.");
  }
  if (!logoSource.includes('- match: "benemérita universidad autónoma de puebla"') || !logoSource.includes("Logo_de_la_BUAP.svg")) {
    failures.push("BUAP must have a recognizable vector logo, not an unmatched institution.");
  }
  if (
    !exists("assets/img/cv-organizations/actinver.webp") ||
    !logoSource.includes('logo: "/assets/img/cv-organizations/actinver.webp"') ||
    logoSource.includes("Logo_de_Actinver.svg") ||
    cvStyles.includes("Logo_de_Actinver.svg")
  ) {
    failures.push("Actinver must use the user's local square logo, not the old SVG wordmark.");
  }
  // AbaQuant's canonical repository now provides the owner-maintained icon.
  if (
    !logoSource.includes('- match: "abaquant"') ||
    !logoSource.includes("https://raw.githubusercontent.com/AbaQuant/AbaQuant/main/docs/_static/q_light.png")
  ) {
    failures.push("AbaQuant must use its official repository icon.");
  }
  if (
    !exists("assets/img/cv-organizations/preety-good-quantum-cat.webp") ||
    !logoSource.includes('- match: "preety good quantum oe"') ||
    !logoSource.includes('logo: "/assets/img/cv-organizations/preety-good-quantum-cat.webp"')
  ) {
    failures.push("The quantum organization must use the owner-approved cat icon.");
  }
  const libraryAssets = {
    proximitygraphs: "proximitygraphs.svg",
    "trend estimation": "trendestimation.svg",
    awesomefigures: "awesomefigures.svg",
    "docling math": "doclingmath.svg",
  };
  for (const [name, file] of Object.entries(libraryAssets)) {
    const path = "assets/img/cv-organizations/" + file;
    if (!exists(path) || !logoSource.includes('- match: "' + name + '"') || !logoSource.includes('logo: "/' + path + '"')) {
      failures.push("Missing authored-library logo or mapping: " + name);
    }
  }
  for (const name of ["trend estimation", "awesomefigures", "docling math"]) {
    if (!logoSource.includes('- match: "' + name + '"\n  hide: true') || !cvRenderer.includes("{% unless cv_hide_org_icon %}")) {
      failures.push("Owner-requested text-only organization must not render an icon: " + name);
    }
  }
  const libraryCv = read("_data/cv.yml").split("    Programming Experience:")[1]?.split("    Academic Experience:")[0] || "";
  const libraryRoles = [
    ["organization: AbaQuant", 'role: "Author & Lead Developer"'],
    ["organization: ProximityGraphs", 'role: "Co-author & Maintainer"'],
    ["organization: Trend Estimation", 'role: "Author & Maintainer"'],
    ["organization: AwesomeFigures", 'role: "Author & Maintainer"'],
    ["organization: Docling Math", 'role: "Author & Maintainer"'],
  ];
  for (const [organization, role] of libraryRoles) {
    const origin = libraryCv.indexOf(organization);
    const segment = libraryCv.slice(Math.max(0, origin - 250), origin + 250);
    if (origin < 0 || !segment.includes(role)) {
      failures.push("Missing library authorship credit on the organization line: " + organization);
    }
  }
  if (!libraryCv.includes("organization: OpenAI") || !libraryCv.includes('role: "Contributor"')) {
    failures.push("The external OpenAI SDK must remain credited as a contribution, not authorship.");
  }
  if (!exists("scripts/audit-cv-organization-logos.mjs") || !exists("docs/CV_LOGO_AUDIT.md")) {
    failures.push("The organization-logo audit and reproducible checker must remain available.");
  }
  if (
    !cvRenderer.includes('class="cv-org-symbol"') ||
    !cvRenderer.includes('cv-org-icon"') ||
    !cvRenderer.includes('class="cv-org-logo"') ||
    !cvStyles.includes('data-cv-show-icons="false"] .cv-org-symbol')
  ) {
    failures.push("Organization and institution labels must retain their logo and fallback icon.");
  }
  if (["cv-entry-symbol", "cv-skills-icon", "cv-language-icon", "fa-arrow-up-right-from-square"].some((token) => cvRenderer.includes(token))) {
    failures.push("CV headings, positions, skills, and languages must remain free of decorative icons.");
  }
  const cvSources = read("_data/cv.yml");

  // Event entries require a title, role and date. Affiliated entries name the
  // genuine institution; independent research instead supplies a source link,
  // without manufacturing an employer or a decorative explanation row.
  // Skills and languages are taxonomies, not dated career events.
  const metadataEntries = [];
  let metadataSection = "";
  let currentEntry = null;
  for (const line of cvSources.split("\n")) {
    const sectionMatch = line.match(/^    ([A-Za-z][^:]+):\s*$/);
    if (sectionMatch) {
      metadataSection = sectionMatch[1];
      currentEntry = null;
      continue;
    }
    const entryMatch = line.match(/^      - (name|degree):\s*(.+)$/);
    if (entryMatch) {
      if (metadataSection === "Technical Skills" || metadataSection === "Languages") {
        currentEntry = null;
        continue;
      }
      currentEntry = {
        section: metadataSection,
        name: entryMatch[2],
        role: false,
        date: false,
        affiliation: false,
        sourceLink: false,
      };
      metadataEntries.push(currentEntry);
      continue;
    }
    if (!currentEntry) continue;
    if (/^        role:/.test(line)) currentEntry.role = true;
    if (/^        date:/.test(line)) currentEntry.date = true;
    if (/^        (organization|institution):/.test(line)) currentEntry.affiliation = true;
    if (/^        (links|url):/.test(line)) currentEntry.sourceLink = true;
  }
  if (metadataEntries.length < 80) {
    failures.push("Too few event-based CV entries were checked for four-field metadata.");
  }
  for (const entry of metadataEntries) {
    if (!entry.name || !entry.role || !entry.date || (!entry.affiliation && !entry.sourceLink)) {
      failures.push("CV core metadata or independent research source missing: " + entry.section + " / " + entry.name);
    }
  }
  if (
    cvSources.includes("        context:") ||
    cvRenderer.includes("entry.context") ||
    cvRenderer.includes('class="cv-context"') ||
    cvStyles.includes(".cv-context") ||
    !cvRenderer.includes("{{ entry.name | escape }}")
  ) {
    failures.push("CV must omit standalone explanatory research rows while retaining real names and sources.");
  }

  const credentialSource = read("_data/credentials.yml");
  const creds = cvSources.split("    Credentials:")[1]?.split("    Languages:")[0] || "";
  const featuredCredentials = credentialSource.split("  - id: specializations")[1]?.split("  - id: academic-schools")[0] || "";
  const independentCredentials = credentialSource.split("  - id: independent-courses")[1]?.split("  - id: specialization-courses")[0] || "";
  const expectedCredentialCount =
    [...featuredCredentials.matchAll(/^      - title: /gm)].length + [...independentCredentials.matchAll(/^      - title: /gm)].length;
  const cvCredentialCount = [...creds.matchAll(/^      - name: /gm)].length;
  if (!creds || cvSources.includes("    Online Courses:") || cvCredentialCount !== expectedCredentialCount) {
    failures.push("Credentials must mirror the website's curated specialization and independent-course lists.");
  }
  const steppingStoneSource = read("_pages/papers/stepping-stone.md");
  const manuscriptCvRecords = cvSources.split("    Manuscripts:")[1]?.split("    Completed Research:")[0] || "";
  const publishedCvRecords = cvSources.split("    Published Articles & Technical Writing:")[1]?.split("    Selected Academic Projects:")[0] || "";
  if (
    !cvSources.includes("Elsevier · Discrete Applied Mathematics · Under Review") ||
    !manuscriptCvRecords.includes('organization: "Elsevier · Computational Geometry"\n        publication_stage: published') ||
    !manuscriptCvRecords.includes("10.1016/j.comgeo.2026.102287") ||
    !manuscriptCvRecords.includes("https://www.sciencedirect.com/science/article/pii/S0925772126000453") ||
    publishedCvRecords.includes("Geometry and Volume of Stepping-Stone Diversion Neighborhoods") ||
    !steppingStoneSource.includes("label: Published") ||
    !steppingStoneSource.includes("publication_stage: published") ||
    !steppingStoneSource.includes('doi: "10.1016/j.comgeo.2026.102287"')
  ) {
    failures.push("Elsevier Stepping-Stone must retain published metadata, journal URL and DOI in CV Manuscripts.");
  }
  // Owner's November 2026 request supersedes the earlier preference to
  // leave standalone-course descriptions blank. Each course now has one
  // short, method-specific description in both sources.
  const courseEntries = [...independentCredentials.matchAll(/^      - title: "([^"]+)"[\s\S]*?(?=^      - title: |$(?![\s\S]))/gm)];
  const cvEntries = [...creds.matchAll(/^      - name: "([^"]+)"[\s\S]*?(?=^      - name: |$(?![\s\S]))/gm)];
  const cvByName = new Map(cvEntries.map((match) => [match[1], match[0]]));
  if (courseEntries.length !== 13) {
    failures.push("Exactly 13 standalone courses should be present in credentials source.");
  }
  for (const match of courseEntries) {
    const [, name] = match;
    const description = match[0].match(/^        description: "([^"]+)"$/m)?.[1];
    const cvBlock = cvByName.get(name) || "";
    if (
      match[0].includes('issuer: "DataCamp"') &&
      (!match[0].includes('issued: "Nov 2025"') || !cvBlock.includes('date: "Nov 2025"') || /^        credential:/m.test(cvBlock))
    ) {
      failures.push("DataCamp courses must show Nov 2025 without a displayed credential ID: " + name);
    }
    if (
      !description ||
      description.length > 94 ||
      !cvBlock.includes('role: "Course"') ||
      !cvBlock.includes("        highlights:") ||
      !cvBlock.includes('          - "' + description + '"')
    ) {
      failures.push("Standalone course description missing, too long, or unsynchronized: " + name);
    }
  }
  if (
    !read("_pages/credentials.md").includes("{{ item.description | escape }}") ||
    !read("_sass/_portfolio.scss").includes(".credentials-description") ||
    !read("_sass/_portfolio.scss").includes('.credentials-list[data-view="compact"] .credentials-description')
  ) {
    failures.push("Credentials archive must display standalone-course summaries in noncompact views.");
  }
  const cnnPaperSource = read("_pages/papers/activation-patching-effects-add-up.md");
  const cnnFigurePath = "assets/img/portfolio/activation-patching-figure1.avif";
  if (!exists(cnnFigurePath)) {
    failures.push("CNN paper must include the uploaded Figure 1 screenshot.");
  } else {
    const cnnFigureBytes = fs.readFileSync(path.join(root, cnnFigurePath));
    if (cnnFigureBytes.length < 4000 || cnnFigureBytes.toString("ascii", 4, 12) !== "ftypavif") {
      failures.push("CNN paper Figure 1 preview must be a valid local AVIF image.");
    }
  }
  if (
    !cnnPaperSource.includes("image: /" + cnnFigurePath) ||
    !cnnPaperSource.includes("detail_image: /assets/img/portfolio/activation-patching-first-page.webp") ||
    !cnnPaperSource.includes("pdf: /papers/espino_2026_activation-patching-effects-add-up.pdf")
  ) {
    failures.push("CNN paper card should show the actual uploaded figure, while its detail keeps the first-page preview and original PDF.");
  }
  const abaArticle = read("_pages/articles/abaquant-finanzas-matematicas.md");
  const abaPress = read("_data/press.yml");
  const abaArchive = read("_pages/papers.md");
  const abaImagePath = "assets/img/portfolio/abaquant-la-catarina-article.avif";
  const abaCvSection = cvSources.split("    Published Articles & Technical Writing:")[1]?.split("    Selected Academic Projects:")[0] || "";
  if (abaPress.includes("AbaQuant: Finanzas matemáticas, valuación y gestión del riesgo")) {
    failures.push("Coauthored AbaQuant publication should be moved out of Press & Media, not duplicated there.");
  }
  if (
    !abaArchive.includes('id="published-technical-articles"') ||
    !abaArchive.includes("published_articles = journal_publications | concat: technical_articles") ||
    !abaArchive.includes("for item in published_articles")
  ) {
    failures.push("Papers archive must have an independent published technical writing section.");
  }
  if (
    !abaArticle.includes("portfolio_type: article") ||
    !abaArticle.includes("permalink: /articles/abaquant-finanzas-matematicas.html") ||
    !abaArticle.includes("Heriberto Espino Montelongo and Owen Paredes Conde") ||
    !abaArticle.includes("26 October 2026") ||
    !abaArticle.includes("image: /" + abaImagePath) ||
    !abaArticle.includes("detail_image: /" + abaImagePath) ||
    !abaArticle.includes('resource_url: "https://lacatarina.udlap.mx/2026/10/abaquant-finanzas-matematicas-valuacion-y-gestion-del-riesgo/"')
  ) {
    failures.push("Coauthored technical article must include correct stage, author credit, publication link and screenshot.");
  }
  if (
    !exists(abaImagePath) ||
    fs.readFileSync(path.join(root, abaImagePath)).toString("ascii", 4, 12) !== "ftypavif" ||
    !abaCvSection.includes("First Author · Published Technical Article") ||
    !abaCvSection.includes("articles/abaquant-finanzas-matematicas.html") ||
    abaCvSection.includes("Technical writing: coauthored an AbaQuant article with Owen Paredes Conde.")
  ) {
    failures.push("AbaQuant image asset and separate CV technical-writing entry are required.");
  }
  const interactiveArticle = read("_pages/articles/the-empty-space-that-makes-a-network.md");
  const interactiveFigure = "assets/img/portfolio/proximitygraphs-empty-space-compare.svg";
  const interactiveUrl = "https://heri-espino.github.io/proximitygraphs-siam-figures/article.html";
  if (
    !interactiveArticle.includes("portfolio_type: article") ||
    !interactiveArticle.includes("importance: 2") ||
    !interactiveArticle.includes("Heriberto Espino-Montelongo and Héctor Maravillo") ||
    !interactiveArticle.includes("Proposed SIAM News feature") ||
    !interactiveArticle.includes("not been submitted") ||
    !interactiveArticle.includes("image: /" + interactiveFigure) ||
    !interactiveArticle.includes(interactiveUrl) ||
    !interactiveArticle.includes("github:") ||
    !exists(interactiveFigure) ||
    !fs.readFileSync(path.join(root, interactiveFigure), "utf8").includes("<svg") ||
    !abaCvSection.includes('role: "First Author · Interactive Technical Feature"') ||
    !interactiveArticle.includes("Coauthored the original interactive feature with Héctor Maravillo") ||
    !abaCvSection.includes("articles/the-empty-space-that-makes-a-network.html") ||
    !abaCvSection.includes(interactiveUrl) ||
    !abaArchive.includes("02 / Publications") ||
    !abaArchive.includes("clearly labeled author-hosted features")
  ) {
    failures.push("ProximityGraphs author-hosted technical feature must appear beside La Catarina on CV/Papers without claiming SIAM publication.");
  }
  if (
    !cvScript.includes("const emphasizedLabels = new Set()") ||
    !cvScript.includes('root.querySelectorAll("#cv-document .cv-highlights li")') ||
    !cvScript.includes('emphasized.textContent = label + ":"') ||
    cvScript.includes("const keywords = [") ||
    !abaArticle.includes("first-listed author")
  ) {
    failures.push("CV must highlight complete, nonrepeating labels and preserve AbaQuant author order.");
  }
  const trendDraft = read("_pages/papers/smoothness-integrated-trend-distances.md");
  const archiveUI = read("assets/js/portfolio-views.js");
  const archiveCSS = read("_sass/_portfolio.scss");
  const credentialsPage = read("_pages/credentials.md");
  const credentialsJS = read("assets/js/credentials.js");
  const portfolioArchivePaths = ["_pages/projects.md", "_pages/press.md"];
  for (const archivePath of portfolioArchivePaths) {
    const source = read(archivePath);
    if (!source.includes("data-portfolio-archive") || !source.includes('data-view="list"')) {
      failures.push("Portfolio archives must render as lists even before JS initialization: " + archivePath);
    }
  }
  if (
    !archiveUI.includes('document.createElement("details")') ||
    !archiveUI.includes("settings.append(summary, controls)") ||
    !archiveUI.includes("collection.before(settings, status, empty)") ||
    !archiveUI.includes("portfolio-display-chevron") ||
    !archiveUI.includes("Compact list") ||
    !archiveUI.includes('setView("list");') ||
    !archiveUI.includes('view.value = "list";') ||
    !archiveCSS.includes('.portfolio-grid[data-view="compact"]') ||
    !archiveCSS.includes(".portfolio-display-settings[open] .portfolio-display-chevron")
  ) {
    failures.push("Archive controls must default to hidden chevron settings, list view, and support compact list.");
  }
  if (
    !credentialsPage.includes('<details class="portfolio-display-settings') ||
    !credentialsPage.includes('<option value="compact">Compact list</option>') ||
    !credentialsPage.includes('data-view="list"') ||
    !credentialsJS.includes('view.value = "list"') ||
    !archiveCSS.includes('.credentials-list[data-view="compact"]')
  ) {
    failures.push("Credentials must share the collapsed control and compact-list behavior.");
  }
  const notesPage = read("_pages/notes.md");
  const homePage = read("_pages/about.md");
  const siteHeader = read("_includes/header.liquid");
  const handwritten = read("_pages/papers/handwritten-trend-estimation-notes.md");
  const randomVectors = read("_pages/notes/random-variables-as-vectors.md");
  // The published notebook has its own page-one thumbnail, its own spectral
  // detail preview, and an actual public PDF (not a placeholder or another paper).
  if (
    !handwritten.includes("image: /assets/img/portfolio/handwritten-trend-first-page.webp") ||
    !handwritten.includes("detail_image: /assets/img/portfolio/handwritten-trend-spectral-preview.webp") ||
    !handwritten.includes("pdf: /notes/notes%20on%20trend%20estimation.pdf") ||
    !handwritten.includes("pdf_new_tab: true") ||
    !exists("assets/img/portfolio/handwritten-trend-first-page.webp") ||
    !exists("assets/img/portfolio/handwritten-trend-spectral-preview.webp") ||
    !exists("notes/notes on trend estimation.pdf") ||
    fs.statSync(path.join(root, "notes/notes on trend estimation.pdf")).size < 1_000_000 ||
    !read("_layouts/portfolio-item.liquid").includes("page.pdf_new_tab")
  ) {
    failures.push("Handwritten trend notes must use distinct PDF first-page / spectral previews and a valid PDF action.");
  }

  if (
    siteHeader.includes("Notes|/notes/") ||
    homePage.includes('id="notes" title="Notes"') ||
    homePage.includes("assign featured_notes") ||
    !notesPage.includes("nav: false") ||
    !notesPage.includes("standalone Notes archive has been retired") ||
    !handwritten.includes("portfolio_type: paper") ||
    !handwritten.includes("Handwritten working notes · Not submitted") ||
    !randomVectors.includes("portfolio_type: paper") ||
    !cvSources.includes("Handwritten Notes on Penalized Trend Estimation and Smoothness Optimization") ||
    !cvSources.includes("papers/handwritten-trend-estimation-notes.html")
  ) {
    failures.push("Both mathematical research notes must remain in Working Drafts & Notes, without a Notes navbar/homepage section.");
  }
  const groupedDocuments = [
    ["_pages/papers/handwritten-trend-estimation-notes.md", "research_notes"],
    ["_pages/notes/random-variables-as-vectors.md", "research_notes"],
    ["_pages/papers/componentwise-knn-isomap-lecture.md", "research_notes"],
    ["_pages/papers/maxcut-sdp-eva-clustering-tutorial.md", "research_notes"],
    ["_pages/papers/academic-support-persistence-incentive.md", "internal_research"],
    ["_pages/papers/mathematics-support-classroom-performance.md", "internal_research"],
    ["_pages/papers/course-grades-comparability.md", "internal_research"],
    ["_pages/papers/student-engagement-adaptation.md", "internal_research"],
  ];
  for (const [filename, group] of groupedDocuments) {
    if (!read(filename).includes("archive_group: " + group)) {
      failures.push("Papers archive grouping was changed without a document-type label: " + filename);
    }
  }
  const papersArchive = read("_pages/papers.md");
  if (
    !papersArchive.includes('data-collection-label="Papers" data-view="list"') ||
    (papersArchive.match(/data-portfolio-group data-view="list"/g) || []).length !== 4 ||
    !(
      papersArchive.indexOf('id="submitted-manuscripts"') < papersArchive.indexOf('id="published-technical-articles"') &&
      papersArchive.indexOf('id="published-technical-articles"') < papersArchive.indexOf('id="working-drafts"') &&
      papersArchive.indexOf('id="working-drafts"') < papersArchive.indexOf('id="internal-research-papers"')
    ) ||
    !papersArchive.includes("02 / Publications") ||
    !papersArchive.includes("03 / Working drafts and learning materials") ||
    !papersArchive.includes("04 / Internal research")
  ) {
    failures.push("Papers must show Submitted, Published, Research Notes and Internal Research, each defaulting to list.");
  }

  // A journal submission is not peer-review acceptance. Preserve both verified
  // anonymous PDF files under one detail page and the Wiley publisher favicon.
  const jfmPage = read("_pages/papers/posterior-integration-volatility-wti-asian-options.md");
  const jfmLogo = read("_data/cv_organization_logos.yml");
  if (
    !papersArchive.includes("item.hide_from_papers != true") ||
    !read("_pages/about.md").includes("item.hide_from_papers != true") ||
    !jfmPage.includes('label: "Submitted"') ||
    !jfmPage.includes('status: "Submitted to The Journal of Futures Markets · Wiley"') ||
    !jfmPage.includes("secondary_pdf: /papers/when-does-posterior-integration-change-option-values-supplement.pdf") ||
    !jfmPage.includes("/assets/img/portfolio/jfm-posterior-integration-figure.webp") ||
    !jfmPage.includes("/assets/img/portfolio/jfm-posterior-integration-first-page.webp") ||
    !jfmPage.includes("/assets/img/portfolio/jfm-posterior-integration-supplement-first-page.webp") ||
    !jfmLogo.includes('match: "wiley"') ||
    !jfmLogo.includes("domain=wiley.com&sz=128")
  ) {
    failures.push("Wiley JFM submission, icon, paired PDFs and both first-page previews must be indexed.");
  }
  // The owner unlisted six records from Papers and homepage previews only.
  // Detail URLs, source files, PDFs, CV and scholarly metadata remain intact.
  const hiddenPaperSources = [
    "_pages/papers/privileged-template-priors-cnns.md",
    "_pages/papers/bayesian-parameter-uncertainty-wti.md",
    "_pages/papers/guerrero-penalized-trend-estimation.md",
    "_pages/papers/smoothness-integrated-trend-distances.md",
    "_pages/papers/dynamic-forecast-optimal-smoothness.md",
    "_pages/papers/smoothness-indexed-pls-python.md",
  ];
  for (const sourcePath of hiddenPaperSources) {
    const page = read(sourcePath);
    if (
      !page.includes("hide_from_papers: true") ||
      !page.includes("portfolio_type: paper") ||
      !page.includes("permalink: ") ||
      page.includes("published: false")
    ) {
      failures.push("Unlisted paper must keep its public detail URL and remain a source record: " + sourcePath);
    }
  }
  const archiveCheck = read("scripts/verify-paper-archive.mjs");
  if (
    !archiveCheck.includes("const expectedSubmitted = 5;") ||
    !archiveCheck.includes("const expectedPublished = 3;") ||
    !archiveCheck.includes("const expectedDrafts = 4;") ||
    !archiveCheck.includes("const expectedInternalResearch = 4;") ||
    !archiveCheck.includes("hiddenRoutes") ||
    !archiveCheck.includes("Hidden paper detail URL was deleted rather than merely unlisted")
  ) {
    failures.push(
      "Rendered Papers archive checks must preserve five pending submissions, three published/writing records, four research notes, four internal studies and six hidden detail pages."
    );
  }
  const manuscriptResearchGroup = cvSources.split("    Manuscripts:")[1]?.split("    Completed Research:")[0] || "";
  const completedResearchGroup = cvSources.split("    Completed Research:")[1]?.split("    Working Drafts & Notes:")[0] || "";
  const researchDraftGroup = cvSources.split("    Working Drafts & Notes:")[1]?.split("    Programming Experience:")[0] || "";
  const researchGroup = manuscriptResearchGroup + completedResearchGroup + researchDraftGroup;
  const researchCount = [...manuscriptResearchGroup.matchAll(/^      - name: /gm)].length;
  const completedCount = [...completedResearchGroup.matchAll(/^      - name: /gm)].length;
  const draftCount = [...researchDraftGroup.matchAll(/^      - name: /gm)].length;
  if (researchCount !== 6 || completedCount !== 8 || draftCount !== 7) {
    failures.push(
      "CV Manuscripts must contain one published Elsevier journal article and five pending manuscripts, alongside eight completed outputs and seven working drafts."
    );
  }
  const completedTitles = [
    "Stepping-Stone Volume Validation",
    "TrendEstimation — Spectral Methods for Smoothing Parameter Selection",
    "Activation-Patching Effects Reproducibility",
    "Student Engagement and Adaptation",
    "Instructor Grade Heterogeneity",
    "Support Persistence After Incentives",
    "Mathematics Support and Classroom-Relative Performance",
    "Estimation of Latent Risk in the U.S. Market Using Representative Variables",
  ];
  const draftTitles = [
    "Smoothness-Integrated Trend Distances with Nonzero Difference Drift",
    "Dynamic Forecast-Optimal Smoothness for Penalized Trend Estimation",
    "Smoothness-Indexed Penalized Trend Estimation in Python",
    "Componentwise kNN-Isomap",
    "From Max-Cut to Semidefinite Programming",
    "Handwritten Notes on Penalized Trend Estimation",
    "Mathematical Notes on Random Variables as Vectors",
  ];
  if (
    completedTitles.some(
      (title) => !completedResearchGroup.includes("      - name: " + title) && !completedResearchGroup.includes('      - name: "' + title)
    ) ||
    draftTitles.some((title) => !researchDraftGroup.includes("      - name: " + title) && !researchDraftGroup.includes('      - name: "' + title)) ||
    completedResearchGroup.includes("Working Draft") ||
    !completedResearchGroup.includes("zenodo.21291269") ||
    !completedResearchGroup.includes("projects/latent-risk-us-market.html") ||
    researchDraftGroup.includes('role: "Study Lead"')
  ) {
    failures.push("Research records must retain the owner-requested completed versus working classification and their links.");
  }
  if (
    !manuscriptResearchGroup.includes("Elsevier · Discrete Applied Mathematics · Under Review") ||
    !manuscriptResearchGroup.includes("Springer Nature · SN Computer Science · Under Review") ||
    researchDraftGroup.includes("Under Review") ||
    !manuscriptResearchGroup.includes("Wiley · The Journal of Futures Markets · Submitted") ||
    !manuscriptResearchGroup.includes("when-does-posterior-integration-change-option-values-supplement.pdf") ||
    researchDraftGroup.includes("Posterior Integration and Volatility Inputs in WTI Asian Options")
  ) {
    failures.push("CV Manuscripts must preserve the pending Elsevier, Springer, and Wiley records alongside the published Elsevier article.");
  }
  const manuscriptTitlesInOrder = manuscriptResearchGroup
    .split("\n")
    .filter((line) => line.startsWith("      - name: "))
    .map((line) => line.trim().replace("- name: ", "").replaceAll('"', ""));
  if (
    !manuscriptTitlesInOrder[0]?.startsWith("Geometry and Volume of Stepping-Stone") ||
    !manuscriptTitlesInOrder[1]?.startsWith("Unit-Region Factorization")
  ) {
    failures.push("Published Stepping-Stone must appear before Unit-Region Factorization in CV Manuscripts.");
  }
  const steppingStoneInManuscripts = [
    ...manuscriptResearchGroup.matchAll(
      /^      - name: Geometry and Volume of Stepping-Stone Diversion Neighborhoods in Euclidean Spaces of Arbitrary Dimension$/gm
    ),
  ].length;
  const compactSteppingStone = manuscriptResearchGroup.split("      - name: Unit-Region Factorization")[0];
  if (
    steppingStoneInManuscripts !== 1 ||
    !compactSteppingStone.includes('url: "https://www.sciencedirect.com/science/article/pii/S0925772126000453"') ||
    !compactSteppingStone.includes('label: DOI, url: "https://doi.org/10.1016/j.comgeo.2026.102287"') ||
    !compactSteppingStone.includes('label: Portfolio, url: "https://heri-espino.github.io/papers/stepping-stone.html"') ||
    (compactSteppingStone.match(/label:/g) || []).length !== 2 ||
    compactSteppingStone.includes("location:") ||
    compactSteppingStone.includes("Peer-Reviewed Journal Article") ||
    compactSteppingStone.includes("Computational Geometry · Published")
  ) {
    failures.push("Stepping-Stone CV entry must have first-author role, date, journal link, DOI and portfolio only.");
  }
  if (
    !cvRenderer.includes("title == 'Completed Research'") ||
    !cvRenderer.includes("title == 'Working Drafts & Notes'") ||
    !cvRenderer.includes("title == 'Manuscripts'") ||
    !cvScriptNormalized.includes('"Completed Research": "Completed Research"') ||
    !cvScriptNormalized.includes('"Working Drafts & Notes": "Working Drafts & Notes"') ||
    !cvScriptNormalized.includes('Manuscripts: "Manuscripts"')
  ) {
    failures.push("Submitted, completed and working research must remain separate printable and selectable CV sections.");
  }
  const manuscriptMonths = [
    { name: "Unit-Region Factorization for Empty-Region Proximity Graphs", month: "Jun 2026", page: "_pages/papers/unit-region-factorization.md" },
    {
      name: "When Do Activation-Patching Effects Add Up? Evidence from Controlled CNNs",
      month: "Oct 2026",
      page: "_pages/papers/activation-patching-effects-add-up.md",
    },
  ];
  if (
    !manuscriptCvRecords.includes("date: Nov 2026") ||
    !steppingStoneSource.includes('display_date: "Nov 2026"') ||
    !manuscriptResearchGroup.includes("Geometry and Volume of Stepping-Stone Diversion Neighborhoods") ||
    !abaArchive.includes('journal_publications = items | where: "publication_stage", "published"')
  ) {
    failures.push("The published Elsevier journal record must appear exactly once, under Manuscripts with the Nov 2026 online-publication date.");
  }
  for (const { name, month, page } of manuscriptMonths) {
    const positionUnquoted = manuscriptResearchGroup.indexOf("      - name: " + name);
    const positionQuoted = manuscriptResearchGroup.indexOf('      - name: "' + name + '"');
    const position = positionUnquoted >= 0 ? positionUnquoted : positionQuoted;
    const end = manuscriptResearchGroup.indexOf("\n      - name:", position + 1);
    const block = manuscriptResearchGroup.slice(position, end < 0 ? undefined : end);
    if (position < 0 || !block.includes("date: " + month) || !read(page).includes('display_date: "' + month + '"')) {
      failures.push("CV and portfolio paper date must match the user-confirmed month: " + name);
    }
  }
  if (
    manuscriptResearchGroup.includes("organization_url: https://link.springer.com/journal/42979") ||
    !manuscriptResearchGroup.includes("papers/activation-patching-effects-add-up.html") ||
    !manuscriptResearchGroup.includes("papers/espino_2026_activation-patching-effects-add-up.pdf")
  ) {
    failures.push("Springer journal label should not link out, but CNN manuscript and PDF links must remain.");
  }
  const trendTitle = "Smoothness-Integrated Trend Distances with Nonzero Difference Drift";
  if (
    !trendDraft.includes('label: "Working Draft"') ||
    !trendDraft.includes('status: "Research note · Not submitted"') ||
    !trendDraft.includes("importance: 1") ||
    !trendDraft.includes("permalink: /papers/smoothness-integrated-trend-distances.html") ||
    trendDraft.includes("Under Review") ||
    trendDraft.includes("Submitted Manuscript")
  ) {
    failures.push("Smoothness-integrated trend manuscript must be a prominent unsubmitted working draft.");
  }
  if (
    papersArchive.includes('id="featured-working-draft"') ||
    papersArchive.includes("featured_items =") ||
    papersArchive.includes("item.featured != true") ||
    !papersArchive.includes('id="working-drafts"') ||
    !papersArchive.includes("include portfolio/card.liquid item=item") ||
    papersArchive.indexOf('id="submitted-manuscripts"') > papersArchive.indexOf('id="working-drafts"')
  ) {
    failures.push("Submitted manuscripts must precede the notes and internal research sections, without featured promotion.");
  }
  const newResearchPages = [
    ["dynamic-forecast-optimal-smoothness", "Dynamic Forecast-Optimal Smoothness for Penalized Trend Estimation", "Working Draft"],
    ["smoothness-indexed-pls-python", "Smoothness-Indexed Penalized Trend Estimation in Python", "Working Draft"],
    ["posterior-integration-volatility-wti-asian-options", "When Does Posterior Integration Change Option Values", "Submitted"],
    ["componentwise-knn-isomap-lecture", "Componentwise kNN-Isomap", "Research Lecture"],
    ["maxcut-sdp-eva-clustering-tutorial", "From Max-Cut to Semidefinite Programming", "Research Tutorial"],
  ];
  const allScreenshotSlugs = ["smoothness-integrated-trend-distances", ...newResearchPages.map(([slug]) => slug)];
  const pdfFilenameBySlug = {
    "smoothness-integrated-trend-distances": "EspinoMontelongo-2026-Trend_Distances.pdf",
    "dynamic-forecast-optimal-smoothness": "EspinoMontelongo-2026-Forecast_Optimal_Smoothness.pdf",
    "smoothness-indexed-pls-python": "EspinoMontelongo-2026-PLS_Python.pdf",
    "posterior-integration-volatility-wti-asian-options": "when-does-posterior-integration-change-option-values.pdf",
    "componentwise-knn-isomap-lecture": "EspinoMontelongo-2026-Componentwise_Isomap.pdf",
    "maxcut-sdp-eva-clustering-tutorial": "EspinoMontelongo-2026-MaxCut_SDP_EVA.pdf",
  };
  const figureSourcePages = {
    "smoothness-integrated-trend-distances": 4,
    "dynamic-forecast-optimal-smoothness": 10,
    "smoothness-indexed-pls-python": 15,
    "posterior-integration-volatility-wti-asian-options": 6,
    "componentwise-knn-isomap-lecture": 29,
    "maxcut-sdp-eva-clustering-tutorial": 1,
  };
  for (const slug of allScreenshotSlugs) {
    const pagePath = "_pages/papers/" + slug + ".md";
    const pageSource = read(pagePath);
    const frontMatterMatch = pageSource.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
    if (!frontMatterMatch || frontMatterMatch[1].includes("\\ndetail_image:") || frontMatterMatch[1].includes("\\ndetail_image_alt:")) {
      failures.push("Paper metadata must have valid front-matter line breaks, not literal backslash-n text: " + slug);
    }
    const file = pdfFilenameBySlug[slug];
    const pdfPath = "papers/" + file;
    if (!exists(pdfPath)) {
      failures.push("Named PDF source missing: " + pdfPath);
    } else {
      const pdf = fs.readFileSync(path.join(root, pdfPath));
      if (pdf.length < 10000 || pdf.toString("ascii", 0, 5) !== "%PDF-") {
        failures.push("Invalid named PDF: " + pdfPath);
      }
    }
    if (!pageSource.includes("pdf: /papers/" + file) || !researchGroup.includes("https://heri-espino.github.io/papers/" + file)) {
      failures.push("Paper and CV must both link the standardized PDF: " + slug);
    }
    const isSubmittedJfm = slug === "posterior-integration-volatility-wti-asian-options";
    const imagePrefix = isSubmittedJfm ? "/assets/img/portfolio/jfm-posterior-integration" : "/assets/img/portfolio/pdf-page-shots/" + slug;
    const cardImage = imagePrefix + (isSubmittedJfm ? "-figure.webp" : "-figure.avif");
    const detailImage = imagePrefix + (isSubmittedJfm ? "-first-page.webp" : "-first.avif");
    const matchingFigureDescription = isSubmittedJfm
      ? pageSource.includes("Figure 1")
      : pageSource.includes("Page " + figureSourcePages[slug] + ":") || slug === "componentwise-knn-isomap-lecture";
    if (
      pageSource.includes("featured: true") ||
      !pageSource.includes("image: " + cardImage) ||
      !pageSource.includes("detail_image: " + detailImage) ||
      !matchingFigureDescription
    ) {
      failures.push("Paper must be unfeatured and use its correct card/first-page screenshots: " + slug);
    }
    const screenshotPaths = isSubmittedJfm
      ? [
          "assets/img/portfolio/jfm-posterior-integration-figure.webp",
          "assets/img/portfolio/jfm-posterior-integration-first-page.webp",
          "assets/img/portfolio/jfm-posterior-integration-supplement-first-page.webp",
        ]
      : ["figure", "first"].map((suffix) => "assets/img/portfolio/pdf-page-shots/" + slug + "-" + suffix + ".avif");
    for (const imageFile of screenshotPaths) {
      if (!exists(imageFile)) {
        failures.push("PDF screenshot file missing: " + imageFile);
        continue;
      }
      const bytes = fs.readFileSync(path.join(root, imageFile));
      const valid = isSubmittedJfm
        ? bytes.length > 10000 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP"
        : bytes.length > 1000 && bytes.toString("ascii", 4, 12) === "ftypavif";
      if (!valid) failures.push("Invalid or empty PDF screenshot: " + imageFile);
    }
  }
  for (const [slug, title, stage] of newResearchPages) {
    const relPath = "_pages/papers/" + slug + ".md";
    if (!exists(relPath)) {
      failures.push("Missing linked research material: " + relPath);
      continue;
    }
    const source = read(relPath);
    if (
      !source.includes("title: ") ||
      !source.includes(title) ||
      !source.includes('label: "' + stage + '"') ||
      source.includes("featured: true") ||
      !source.includes("permalink: /papers/" + slug + ".html") ||
      source.includes("\\npdf: ") ||
      !researchGroup.includes("papers/" + slug + ".html")
    ) {
      failures.push("Research page or CV link/status not synchronized for: " + slug);
    }
  }
  if (researchGroup.includes("Under Review") && !cvSources.includes("Elsevier · Discrete Applied Mathematics · Under Review")) {
    failures.push("Existing journal review classifications must be retained.");
  }
  if (
    !read("_pages/papers/componentwise-knn-isomap-lecture.md").includes("not a submitted research article") ||
    !read("_pages/papers/maxcut-sdp-eva-clustering-tutorial.md").includes("not represented as a submitted")
  ) {
    failures.push("Lecture/tutorial materials must not be mislabeled as submitted manuscripts.");
  }
  if (
    !researchDraftGroup.trimStart().startsWith('- name: "' + trendTitle + '"') ||
    !researchDraftGroup.includes('role: "Author · Working Draft"') ||
    !researchDraftGroup.includes("papers/smoothness-integrated-trend-distances.html") ||
    /not submitted/i.test(cvSources)
  ) {
    failures.push("CV working drafts must keep their factual links without the repetitive Not Submitted label.");
  }
  // Wide reading has one font/size, line-height and vertical gap between
  // title, organization, links, description, and successive highlights.
  // The extra-compact print density, Harvard, and Europass remain untouched.
  if (cvStylesNormalized.includes(".cv-context") || cvRenderer.includes("entry.context") || cvSources.includes("        context:")) {
    failures.push("No separate research-context rows should appear in screen or print CV layouts.");
  }
  if (
    !cvStylesNormalized.includes("--cv-reading-row-gap: 0.24rem") ||
    !cvStylesNormalized.includes("--cv-reading-font-size: 0.96rem") ||
    !cvStylesNormalized.includes("--cv-reading-line-height: 1.36") ||
    !cvStylesNormalized.includes("font-family: var(--cv-font-stack);") ||
    !cvStylesNormalized.includes("font-size: var(--cv-reading-font-size);") ||
    !cvStylesNormalized.includes("gap: var(--cv-reading-row-gap);") ||
    !cvStylesNormalized.includes("margin: var(--cv-reading-row-gap) 0 0;") ||
    !cvStylesNormalized.includes("margin-top: var(--cv-reading-row-gap);") ||
    !cvStylesNormalized.includes('data-cv-preview="reading"]:not([data-cv-density="latex"])') ||
    !cvStylesNormalized.includes(':not([data-cv-template="harvard"]):not([data-cv-template="europass"])') ||
    !cvStylesNormalized.includes(":is(#cv-document, #cv-timeline) :is(.cv-entry, .cv-compact-entry)")
  ) {
    failures.push("Wide CV must use a shared font, size and equal gaps without changing print or special layouts.");
  }
  if (!cvRenderer.includes('id="cv-document"') || !cvRenderer.includes('class="cv-primary-link"')) {
    failures.push("CV live preview or linked entry titles are missing.");
  }
  if (!cvScript.includes("templateDefaults") || !cvScript.includes('setPreview("reading")')) {
    failures.push("CV custom template color or preview handlers are missing.");
  }
  if (/column-count:\\s*2\\b/.test(cvStyles)) {
    failures.push("CV must remain single-column in every print template.");
  }
  if (!cvStyles.includes("@media print") || !cvStyles.includes('data-cv-template="harvard"')) {
    failures.push("CV print style or classic template is missing.");
  }
  // Harvard's two-column *header* is not a two-column CV: organization and
  // role remain left while city and date sit right, including print preview.
  const harvardHeaderSelectors = [
    '.cv-page[data-cv-template="harvard"] .cv-entry-heading > div',
    '.cv-page[data-cv-template="harvard"] .cv-entry-heading .cv-organization',
    '.cv-page[data-cv-template="harvard"] .cv-entry-heading h3',
    '.cv-page[data-cv-template="harvard"] .cv-entry-heading .cv-meta',
    '.cv-page[data-cv-template="harvard"] .cv-entry-heading .cv-meta .cv-location',
    '.cv-page[data-cv-template="harvard"] .cv-entry-heading .cv-meta .cv-date',
  ];
  if (
    !harvardHeaderSelectors.every((selector) => cvStyles.includes(selector)) ||
    !cvStyles.includes("order: -2;") ||
    !cvStyles.includes("order: -1;") ||
    !cvStyles.includes("align-items: flex-end;") ||
    !cvStyles.includes("grid-template-columns: minmax(0, 1fr) minmax(0, max-content);") ||
    !cvScript.includes("root.dataset.cvTemplate = controls.template.value")
  ) {
    failures.push("Harvard must place icon-bearing organization and role on the left, city then date on the right.");
  }
  if (
    !cvRenderer.includes('class="cv-org-symbol"') ||
    !cvRenderer.includes('class="cv-location"') ||
    !cvRenderer.includes('class="cv-date"') ||
    !cvStyles.includes('data-cv-markers="dashes"')
  ) {
    failures.push("Harvard CV must retain organization icons, city and date fields, and em-dash descriptions.");
  }
}

// The CV header keeps only direct professional contact links. Academic
// discovery profiles remain available in the site's shared identity metadata.
{
  const source = read("_data/cv.yml");
  const social = read("_data/socials.yml");
  const contacts = source.split("  social_networks:")[1]?.split("\n\n  sections:")[0] || "";
  const requiredProfiles = [
    ["LinkedIn", "https://www.linkedin.com/in/" + social.match(/linkedin_username: (.+)/)?.[1]?.trim() + "/"],
    ["GitHub", "https://github.com/" + social.match(/github_username: (.+)/)?.[1]?.trim()],
    ["ORCID", "https://orcid.org/" + social.match(/orcid_id: "([^"]+)"/)?.[1]],
  ];
  for (const [name, url] of requiredProfiles) {
    if (!url || !contacts.includes("network: " + name) || !contacts.includes('url: "' + url + '"')) {
      failures.push("CV header contact missing or out of sync: " + name);
    }
  }
  for (const name of ["Google Scholar", "ResearchGate", "SSRN"]) {
    if (contacts.includes("network: " + name)) failures.push("CV header should omit academic discovery link: " + name);
  }
  for (const key of ["google_scholar_profile_url", "researchgate_profile_url", "ssrn_author_url"]) {
    if (!social.match(new RegExp("^" + key + ": \\S+", "m"))) {
      failures.push("Public academic identity metadata must retain " + key);
    }
  }
  for (const evidence of [
    "Dashboard engineering: built Streamlit views of academic and tutoring records.",
    "Risk screening: implemented dashboard algorithms to flag students needing support.",
    "Quantitative ML: developed cryptocurrency financial-analysis models.",
    "Insurance analytics: applied actuarial modeling to an insurance challenge.",
    "Retail optimization: designed a method to improve in-store sales.",
    "Stepping-Stone Volume Validation",
    "https://doi.org/10.5281/zenodo.21291269",
    'date: "Jun 2025, May 2026"',
    'date: "Mar–Apr 2026"',
  ]) {
    if (!source.includes(evidence)) failures.push("CV evidence missing: " + evidence);
  }
  // The two most recent source files disagree about the 2025 UDLAP
  // Olympiad edition. The site records the award without an ordinal.
  if (source.includes("5th UDLAP Mathematics Olympiad")) {
    failures.push("Unverified 2025 UDLAP Olympiad ordinal reappeared.");
  }
}

// User-curated CV exclusions apply only to the CV, not to project or paper pages.
{
  const source = read("_data/cv.yml");
  const blocked = [
    "Optimal Smoothness Index and Regularization in Guerrero's Penalized Trends",
    "Privileged Template Priors for Mechanistic Interpretability in CNNs",
    "Systemic Liquidity-Crisis Agent-Based Model",
    "Bayesian Uncertainty in WTI Options",
  ];
  for (const title of blocked) {
    if (source.includes("      - name: " + title) || source.includes('      - name: "' + title + '"')) {
      failures.push("Excluded CV research entry reappeared: " + title);
    }
  }

  const section = source.split("    Credentials:")[1]?.split("    Languages:")[0] || "";
  const entries = section.split(/(?=^      - name: )/m).slice(1);
  const specializations = entries.filter((entry) => /^        role: "Specialization"\s*$/m.test(entry));
  if (specializations.length !== 10) {
    failures.push("CV must retain all ten curated Coursera specializations.");
  }
  for (const entry of specializations) {
    const name = entry.match(/^      - name: (.+)$/m)?.[1] || "<unnamed>";
    const highlights = [...entry.matchAll(/^          - (.+)$/gm)];
    if (highlights.length !== 1 || !highlights[0][1].includes(": ") || highlights[0][1].replace(/^["']|["']$/g, "").length > 94) {
      failures.push("Coursera specialization needs one concise skill highlight: " + name);
    }
  }
}

// Regression: compact page geometry must be measured at the same font and
// spacing as the printed clone. The old mismatch stranded large blank areas.
{
  const js = read("assets/js/cv-customize.js");
  const css = read("_sass/_cv.scss");
  if (
    !js.includes('const pageMargins = { latex: "10mm", narrow: "8mm", standard: "13mm", wide: "19mm" };') ||
    !js.includes("const defaultDateOffset = -8;") ||
    !css.includes("body:has(.cv-page) main") ||
    !css.includes('.cv-page[data-cv-density="latex"] .cv-preview-paper-body .cv-highlights {') ||
    !css.includes('.cv-page[data-cv-density="latex"] .cv-preview-paper-body .cv-entry-list {') ||
    !css.includes("font-size: 6.5pt !important;") ||
    !css.includes("margin: 10mm;")
  ) {
    failures.push("CV printed margins and preview-measurement typography must stay synchronized.");
  }
}

// The native PDF must print the page-by-page PREVIEW itself. Previously
// CSS forcibly hid #cv-paged-preview and printed #cv-document at full width.
// This regression guard is intentionally independent of default preview mode.
{
  const js = read("assets/js/cv-customize.js");
  const css = read("_sass/_cv.scss");
  if (
    !js.includes("renderPagedPreview(true)") ||
    !js.includes('root.dataset.cvPrinting = "true"') ||
    !js.includes('root.dataset.cvPrintMeasuring = "true"') ||
    !js.includes('root.dataset.cvPrinting = "false"') ||
    !js.includes('pagedPreview.querySelectorAll("img")') ||
    !css.includes('.cv-page[data-cv-printing="true"] #cv-document') ||
    !css.includes('.cv-page[data-cv-printing="true"] #cv-paged-preview') ||
    !js.includes("if (forPrinting || page.body.scrollHeight <= page.body.clientHeight + 2) continue;") ||
    !css.includes('.cv-page[data-cv-printing="true"] .cv-preview-sheet {') ||
    css.includes("break-after: page;") ||
    css.includes("page-break-after: always;") ||
    !css.includes(".cv-preview-page-number") ||
    !css.includes('.cv-page[data-cv-printing="true"][data-cv-print-measuring="true"] .cv-preview-sheet')
  ) {
    failures.push("Native CV print must use continuous cloned paper-style records without forced page breaks.");
  }
}

// Keep the owner's name top-aligned on every physical page. Single-page
// selections may leave unused space BELOW the content, never above it.
{
  const script = read("assets/js/cv-customize.js");
  const css = read("_sass/_cv.scss");
  if (
    !script.includes("root.dataset.cvSinglePage = pageNumber === 1") ||
    !script.includes("root.dataset.cvDensity = viewDensity.paper;") ||
    !script.includes('"; margin: " + chosenMargin + "; }"') ||
    script.includes("topBalance = Math.floor") ||
    script.includes('root.style.setProperty("--cv-print-top-balance"') ||
    css.includes("padding-top: var(--cv-print-top-balance, 0px) !important;") ||
    !css.includes(".cv-page .cv-preview-paper-body a:visited")
  ) {
    failures.push("CV print must top-align short selections at the selected physical paper margin.");
  }
}

// Research-study CV bullets should state the implemented method, not
// merely describe an observational cohort or repeat sample sizes.
{
  const cv = read("_data/cv.yml");
  const studies = [
    [
      "Student Engagement and Adaptation",
      "Five-state cohort classification: tested nine definitions of engagement and adaptation.",
      "_pages/papers/student-engagement-adaptation.md",
      "five states",
    ],
    [
      "Instructor Grade Heterogeneity",
      "Kolmogorov–Smirnov distances: clustered instructors by grade distributions.",
      "_pages/papers/course-grades-comparability.md",
      "Kolmogorov–Smirnov distances",
    ],
    [
      "Support Persistence After Incentives",
      "Conditional transition rates: measured later tutoring use by earlier visit count.",
      "_pages/papers/academic-support-persistence-incentive.md",
      "conditional continuation rates",
    ],
    [
      "Mathematics Support and Classroom-Relative Performance",
      "PLM Wald tests: examined grade differences associated with mathematics-support use.",
      "_pages/papers/mathematics-support-classroom-performance.md",
      "Wald tests",
    ],
  ];
  for (const [name, method, paper, evidence] of studies) {
    const begin = cv.indexOf("      - name: " + name + "\n");
    const end = cv.indexOf("\n      - name:", begin + 1);
    const record = begin < 0 ? "" : cv.slice(begin, end < 0 ? undefined : end);
    if (!record.includes(method) || method.length > 94 || !read(paper).toLowerCase().includes(evidence.toLowerCase())) {
      failures.push("Research study CV must name a documented statistical method: " + name);
    }
  }
  for (const vague of [
    "Longitudinal analysis: traced engagement patterns",
    "Measurement analysis: studied 26,140",
    "Longitudinal analysis: tracked tutoring among",
    "Statistical inference: compared tutoring use",
  ]) {
    if (cv.includes(vague)) failures.push("Uninformative CV research bullet reappeared: " + vague);
  }
}

// Short, skill-specific CV highlights must remain legible in print.
// Check source copy rather than relying on ellipsis, clipping or tiny fonts.
{
  const source = read("_data/cv.yml");
  const css = read("_sass/_cv.scss");
  let inHighlights = false;
  let checked = 0;
  for (const line of source.split("\n")) {
    if (/^        highlights:\s*$/.test(line)) inHighlights = true;
    else if (/^        [a-z_]+:/.test(line) || /^    [^\s]/.test(line)) inHighlights = false;
    if (!inHighlights || !/^          - /.test(line)) continue;
    const content = line
      .trim()
      .slice(2)
      .replace(/^["']|["']$/g, "");
    checked += 1;
    if (content.length > 94) failures.push("CV print bullet exceeds 94 characters: " + content);
  }
  if (checked < 95) failures.push("CV skill bullet validation covered unexpectedly few highlights.");
  if (
    !css.includes('.cv-page[data-cv-preview="paper"] .cv-preview-paper-body .cv-highlights li') ||
    !css.includes(".cv-page #cv-document .cv-highlights li") ||
    !css.includes("white-space: nowrap") ||
    css.includes("cv-highlights li {\n    overflow: hidden")
  ) {
    failures.push("Print/paper bullets must stay one line without hidden overflow.");
  }
}

// Distinguish public SSRN preprint links from author-only submission tracking.
// Preserve the paper PDF primary action and do not alter peer-review labels.
{
  const cv = read("_data/cv.yml");
  const unitRegion = read("_pages/papers/unit-region-factorization.md");
  const steppingStone = read("_pages/papers/stepping-stone.md");
  const ssrnUrl = "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7634746";
  const trackerUrl = "https://track.authorhub.elsevier.com/?uuid=35e367b9-c1b6-4c73-870c-4252cebfb430";
  if (
    !steppingStone.includes("[SSRN preprint](" + ssrnUrl + ")") ||
    !steppingStone.includes("secondary_pdf: /papers/espino_2026_stepping-stone-empty-regions.pdf")
  ) {
    failures.push("Stepping-Stone SSRN preprint and author PDF must remain on the paper detail page.");
  }
  if (
    !cv.includes('label: Track submission, url: "' + trackerUrl + '"') ||
    !unitRegion.includes("resource_url: " + trackerUrl) ||
    !unitRegion.includes("resource_label: Track submission (Elsevier)") ||
    !unitRegion.includes("pdf: /papers/espino_2026_unit-region-factorization.pdf") ||
    !unitRegion.includes("label: Under Review")
  ) {
    failures.push("Unit-Region submission tracker must preserve the PDF and review status.");
  }
}

// Social cards must resolve to a real JPEG; LinkedIn may not display SVG OG images.
{
  const config = read("_config.yml");
  const cv = read("_pages/cv.md");
  if (
    !config.includes("serve_og_meta: true") ||
    !config.includes("og_image: og-mountain.jpg") ||
    !cv.includes("og_image: og-mountain.jpg") ||
    !exists("assets/img/og-mountain.jpg") ||
    !exists("_images/og-mountain.jpg")
  ) {
    failures.push("Social link previews must use the committed mountain JPEG Open Graph image.");
  }
}

// Zenodo identifiers should retain accessible labels and a recognizable mark.
{
  const source = read("_data/cv.yml");
  const renderer = read("_includes/cv/render.liquid");
  const css = read("_sass/_cv.scss");
  if (
    !source.includes("https://zenodo.org/records/23432463") ||
    !source.includes("https://doi.org/10.5281/zenodo.21291269") ||
    !source.includes("https://doi.org/10.5281/zenodo.25036047") ||
    !source.includes("https://doi.org/10.5281/zenodo.25614999") ||
    !renderer.includes('class="cv-zenodo-mark"') ||
    !renderer.includes("if link.doi") ||
    !/\{\{\s*-?\s*link\.doi\s*\|\s*escape\s*-?\s*\}\}/.test(renderer) ||
    !renderer.includes("zenodo-icon-blue.svg") ||
    !css.includes(".cv-zenodo-mark")
  ) {
    failures.push("Zenodo CV links must retain their source addresses and show the DOI.");
  }
  const zenodoLinks = source.split("\n").filter((line) => /url: "https:\/\/(?:zenodo\.org\/records\/|doi\.org\/10\.5281\/zenodo\.)/.test(line));
  if (
    zenodoLinks.length !== 6 ||
    zenodoLinks.some((line) => {
      const record = line.match(/(?:zenodo\.org\/records\/|zenodo\.)(\d+)/);
      const doi = line.match(/doi: "10\.5281\/zenodo\.(\d+)"/);
      return !record || !doi || record[1] !== doi[1];
    })
  ) {
    failures.push("All six retained Zenodo CV resources must display the DOI matching their linked record.");
  }
  if (
    !source.includes("LaTeX/Beamer, Marp, Markdown") ||
    !source.includes("UMAP, Streamlit") ||
    !source.includes("date: May 2026 — Present") ||
    !source.includes("date: Oct 2026 — Present") ||
    !source.includes("date: Sep 2026 — Present") ||
    !source.includes("Preety Good Quantum OE · Universidad de las Américas Puebla") ||
    !source.includes('organization: "Presented at XXIV School of Probability and Statistics · Centro de Investigación en Matemáticas"')
  ) {
    failures.push("CV software dates, Marp, CIMAT presentation and UDLAP evidence must be preserved.");
  }
}

// Owner-confirmed November 2026 CV facts and paper-only duplicate-link handling.
{
  const cv = read("_data/cv.yml");
  const renderer = read("_includes/cv/render.liquid");
  const css = read("_sass/_cv.scss");
  const springer =
    cv
      .split('      - name: "When Do Activation-Patching Effects Add Up?')[1]
      ?.split('      - name: "When Does Posterior Integration Change Option Values?')[0] || "";
  const wiley = cv.split('      - name: "When Does Posterior Integration Change Option Values?')[1]?.split("    Completed Research:")[0] || "";
  const smm =
    cv.split('      - name: "Asymptotic Characteristics of Proximity Graphs"')[1]?.split('      - name: "ProximityGraphs Python Library"')[0] || "";
  const quantum =
    cv
      .split('      - name: "Quantum Computing Curriculum and Instruction"')[1]
      ?.split('      - name: "C++ Algorithms and Complexity Instruction"')[0] || "";
  const canonical = "https://www.udlap.mx/vidaestudiantil/organizaciones-estudiantiles/";
  const contactTarget = canonical + "#:~:text=heriberto.espinomo%40udlap.mx";
  if (
    !springer.includes('location: "Puebla, Mexico"') ||
    !springer.includes("date: Oct 2026") ||
    !wiley.includes('date: "Nov 2026"') ||
    !wiley.includes("location: Puebla, Mexico") ||
    !smm.includes('location: "Tlaxcala, Mexico"') ||
    !smm.includes('date: "Oct 2026"')
  ) {
    failures.push("CV submission dates and Puebla/Tlaxcala locations must match owner corrections.");
  }
  if (
    !quantum.includes('organization_url: "' + contactTarget + '"') ||
    !quantum.includes('url: "' + contactTarget + '"') ||
    !quantum.includes("paper_hide_redundant_links: true") ||
    !renderer.includes("cv-paper-redundant-links") ||
    !css.includes(".cv-preview-paper-body .cv-links.cv-paper-redundant-links") ||
    !css.includes('.cv-organization a[href*="/organizaciones-estudiantiles/"]')
  ) {
    failures.push("Quantum organization link must target its listed UDLAP contact and hide redundant print links.");
  }
}

// Verified institutional icons and citable ProximityGraphs software release.
{
  const issuers = read("_data/credential_issuers.yml");
  const logoRules = read("_data/cv_organization_logos.yml");
  const cv = read("_data/cv.yml");
  const project = read("_projects/proximity-graphs.md");
  const proximity =
    cv.split("      - name: ProximityGraphs — Computational Geometry Python Library")[1]?.split("      - name: Contributor — OpenAI Python SDK")[0] ||
    "";
  const ownerMarks = {
    "paletas-loreto-owner.webp": 'logo: "/assets/img/cv-organizations/paletas-loreto-owner.webp"',
    "nyu-torch-owner.webp": 'logo: "/assets/img/cv-organizations/nyu-torch-owner.webp"',
    "iese-shield-owner.webp": 'logo: "/assets/img/cv-organizations/iese-shield-owner.webp"',
  };
  for (const [filename, mapping] of Object.entries(ownerMarks)) {
    const asset = "assets/img/cv-organizations/" + filename;
    if (
      !fs.existsSync(asset) ||
      fs.readFileSync(asset).toString("ascii", 0, 4) !== "RIFF" ||
      fs.readFileSync(asset).toString("ascii", 8, 12) !== "WEBP" ||
      (!issuers.includes(mapping) && !logoRules.includes(mapping))
    ) {
      failures.push("Owner-supplied institutional or Paletas logo missing/invalid: " + asset);
    }
  }
  const credentialsTemplate = read("_pages/credentials.md");
  if (
    !issuers.includes('logo: "/assets/img/cv-organizations/nyu-torch-owner.webp"') ||
    !issuers.includes('logo: "/assets/img/cv-organizations/iese-shield-owner.webp"') ||
    !logoRules.includes('- match: "paletas loreto"\\n  logo: "/assets/img/cv-organizations/paletas-loreto-owner.webp"'.replace("\\n", "\n")) ||
    !issuers.includes('logo: "https://paiml.com/assets/img/logo.png"') ||
    !logoRules.includes('- match: "new york university"\\n  issuer_key: nyu'.replace("\\n", "\n")) ||
    !logoRules.includes('- match: "iese business school"\\n  issuer_key: iese'.replace("\\n", "\n")) ||
    !credentialsTemplate.includes("issuer.logo | relative_url") ||
    !credentialsTemplate.includes("issuer_logo_url | escape") ||
    issuers.includes("favicons?domain=nyu.edu") ||
    issuers.includes("favicons?domain=iese.edu")
  ) {
    failures.push("Owner-supplied Paletas, NYU and IESE marks must resolve locally in CV and Credentials.");
  }
  for (const url of [
    "https://proximitygraphs.github.io/ProximityGraphs/",
    "https://github.com/ProximityGraphs/ProximityGraphs",
    "https://pypi.org/project/proximitygraphs/",
    "https://doi.org/10.5281/zenodo.21088183",
  ]) {
    if (!proximity.includes(url)) failures.push("ProximityGraphs CV link missing: " + url);
  }
  if (
    !project.includes("resource_url: https://doi.org/10.5281/zenodo.21088183") ||
    !project.includes('resource_label: "Zenodo · v0.1.0a2"') ||
    !project.includes("Maravillo, Héctor and Villarreal De La Cerda, Diego and Espino-Montelongo, Heriberto") ||
    !project.includes("license = {MIT}") ||
    !project.includes("version = {0.1.0a2}") ||
    !project.includes("external_url: https://proximitygraphs.github.io/ProximityGraphs/")
  ) {
    failures.push("ProximityGraphs project must retain documentation and exact versioned Zenodo citation.");
  }
}

// Owner-directed scholarship, Putnam and compact skills source contract.
{
  const source = read("_data/cv.yml");
  const education = source.split("    Education:")[1]?.split("    Professional Experience:")[0] || "";
  const awards = source.match(/^    Awards:\n[\s\S]*?(?=^    \S[^\n]*:\s*$)/m)?.[0] || "";
  if (
    education.includes("Scholarship: 40%") ||
    (awards.match(/role: "Academic Scholarship"/g) || []).length !== 2 ||
    (awards.match(/Tuition scholarship: 40%\./g) || []).length !== 2 ||
    !awards.includes("Inaugural Mexican Cohort") ||
    !awards.includes("top 10 Putnam representatives in 2024.") ||
    !awards.includes("top 10 Putnam representatives in 2025.") ||
    (awards.match(/role: "Selected Representative"/g) || []).length !== 2 ||
    awards.includes("MAA · Mexico pilot (2024)")
  ) {
    failures.push("Education scholarships must be separate honours, with the Putnam selection also under Awards.");
  }
  if (!source.includes("Microsoft 365 (Excel, Word, PowerPoint, Outlook, Teams, Access)")) {
    failures.push("Use a compact Microsoft productivity skills row.");
  }
}

// Master CV skills must never silently disappear during layout revisions.
{
  const source = read("_data/cv.yml");
  const skills = extractSection(source, "Technical Skills", "Languages");
  if (
    (skills.match(/^\s+name:/gm) || []).length !== 18 ||
    ![
      "Mapper",
      "Bloomberg Terminal",
      "Cloud Composer",
      "Docker Compose",
      "Microsoft Office",
      "Google Workspace",
      "Power BI",
      "SAS",
      "SHAP",
      "Semidefinite Programming (SDP)",
      "Financial Forecasting",
      "Software Package Development",
    ].every((keyword) => skills.includes(keyword))
  ) {
    failures.push("Master CV must retain the complete Skills inventory and historical keywords.");
  }
}

// Short Skills must be a non-destructive view of the complete inventory.
{
  const source = read("_data/cv.yml");
  const skills = extractSection(source, "Technical Skills", "Languages");
  const renderer = read("_includes/cv/render.liquid");
  const js = read("assets/js/cv-customize.js");
  if (
    (skills.match(/^\s+short_values:/gm) || []).length !== 18 ||
    !renderer.includes('id="cv-short-skills"') ||
    !renderer.includes("data-cv-scholarship-key") ||
    !js.includes("syncSkillView()") ||
    !js.includes("scholarshipRecords")
  ) {
    failures.push("Preserve full Skills inventory, reversible short view and linked scholarship dates.");
  }
}

// Academic Europass Minimal keeps STIX Two Text; the header container reaches
// the paper margins while name, links and profile align with the right text column.
{
  const renderer = read("_includes/cv/render.liquid");
  const script = read("assets/js/cv-customize.js");
  const css = read("_sass/_cv.scss");
  const intro = renderer.split('<header class="post-header cv-intro">')[1]?.split("</header>")[0] || "";
  const contactRule =
    css.match(/\.cv-page\[data-cv-template="europass-minimal"\] :is\(#cv-document, \.cv-preview-paper-body\) \.cv-contact \{([^}]*)\}/)?.[1] || "";
  const dateRuleMatches = [
    ...css.matchAll(
      /\.cv-page\[data-cv-template="europass-minimal"\] :is\(#cv-document, \.cv-preview-paper-body\) \.cv-entry-heading \.cv-meta \{([^}]*)\}/g
    ),
  ];
  const dateRule = dateRuleMatches.at(-1)?.[1] || "";
  if (
    !intro.includes('<div class="cv-intro-content">') ||
    !intro.includes('<nav class="cv-contact"') ||
    !intro.includes('class="cv-research-profile"') ||
    !script.includes('? "stix-two-text" : controls.font.value;') ||
    !script.includes('controls.font.value = "stix-two-text";') ||
    !css.includes('--cv-font-stack: "STIX Two Text", Georgia, "Times New Roman", serif;') ||
    !css.includes('.cv-page[data-cv-template="europass-minimal"][data-cv-preview="reading"] .cv-intro {\n  padding-right: 0;\n}') ||
    !css.includes("--cv-date-column: calc(var(--cv-paper-date-column, 20%) + var(--cv-date-horizontal-offset, 0mm));") ||
    !css.includes("--cv-intro-inset: calc(var(--cv-date-column) + var(--cv-column-gap));") ||
    !css.includes("grid-template-columns: minmax(0, var(--cv-date-column)) minmax(0, 1fr);") ||
    !css.includes("margin-left: calc(var(--cv-date-column) + var(--cv-column-gap));") ||
    !css.includes("width: calc(100% - var(--cv-intro-inset));") ||
    !css.includes("margin-left: var(--cv-intro-inset);") ||
    !css.includes("margin: 0.65rem 0 0 var(--cv-intro-inset);") ||
    !css.includes("text-align: left;") ||
    !css.includes("text-align: justify;") ||
    !css.includes("text-align-last: left;") ||
    !css.includes("justify-content: flex-start;") ||
    !contactRule.includes("margin-left: var(--cv-intro-inset);") ||
    contactRule.includes("margin: 0 0 0 var(--cv-intro-inset);") ||
    !dateRule.includes("align-items: flex-end;") ||
    !dateRule.includes("text-align: right !important;") ||
    !renderer.includes('id="cv-content-boundary"') ||
    !renderer.includes('id="cv-content-boundary-value"') ||
    !script.includes('const contentBoundaryStorageKey = "cv-content-boundary-v1";') ||
    !script.includes('boundaryInput.disabled = controls.template.value !== "europass-minimal";') ||
    !script.includes('boundaryInput.addEventListener("input"') ||
    !script.includes('root.style.setProperty("--cv-paper-date-column", width + "%");') ||
    css.includes("--cv-print-margin-left") ||
    !script.includes('stored === "Dec 2027 (expected)"') ||
    !renderer.includes('id="cv-date-position-toggle"') ||
    !renderer.includes('id="cv-date-position-panel"') ||
    !renderer.includes('id="cv-date-offset"') ||
    !script.includes('const dateOffsetStorageKey = "cv-date-horizontal-offset-v1";') ||
    !script.includes('root.style.setProperty("--cv-date-horizontal-offset"') ||
    !script.includes('dateOffsetInput.addEventListener("input"') ||
    !script.includes("window.localStorage.removeItem(dateOffsetStorageKey)") ||
    !css.includes("--cv-date-column: calc(23% + var(--cv-date-horizontal-offset, 0mm));")
  ) {
    failures.push(
      "Academic Europass Minimal must align its header with the entry column, right-align dates, justify the introduction, and expose shared date and text-column position controls."
    );
  }
}

if (failures.length > 0) {
  console.error("Starter style contract check failed:");
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log("Starter style contract check passed.");
