/**
 * Verify the rendered Jekyll output, not just the source files.
 *
 * This prevents a successful deploy from silently omitting paper pages when
 * their YAML front matter is invalid. Run AFTER `bundle exec jekyll build`.
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const slugs = [
  "smoothness-integrated-trend-distances",
  "dynamic-forecast-optimal-smoothness",
  "smoothness-indexed-pls-python",
  "posterior-integration-volatility-wti-asian-options",
  "componentwise-knn-isomap-lecture",
  "maxcut-sdp-eva-clustering-tutorial",
];
const pdfs = {
  "smoothness-integrated-trend-distances": "EspinoMontelongo-2026-Trend_Distances.pdf",
  "dynamic-forecast-optimal-smoothness": "EspinoMontelongo-2026-Forecast_Optimal_Smoothness.pdf",
  "smoothness-indexed-pls-python": "EspinoMontelongo-2026-PLS_Python.pdf",
  "posterior-integration-volatility-wti-asian-options": "when-does-posterior-integration-change-option-values.pdf",
  "componentwise-knn-isomap-lecture": "EspinoMontelongo-2026-Componentwise_Isomap.pdf",
  "maxcut-sdp-eva-clustering-tutorial": "EspinoMontelongo-2026-MaxCut_SDP_EVA.pdf",
};
const expectedSubmitted = 5;
const expectedPublished = 3;
const expectedDrafts = 4;
const expectedInternalResearch = 4;
const hiddenSlugs = new Set(["smoothness-integrated-trend-distances", "dynamic-forecast-optimal-smoothness", "smoothness-indexed-pls-python"]);
const hiddenRoutes = [
  ["/projects/cnn-primitive-bases.html", "_pages/papers/privileged-template-priors-cnns.md"],
  ["/papers/bayesian-parameter-uncertainty-wti.html", "_pages/papers/bayesian-parameter-uncertainty-wti.md"],
  ["/projects/sp500-trend-comparison.html", "_pages/papers/guerrero-penalized-trend-estimation.md"],
  ...[...hiddenSlugs].map((slug) => [`/papers/${slug}.html`, `_pages/papers/${slug}.md`]),
];

const site = path.resolve(process.argv[2] ?? "_site");
const archivePath = path.join(site, "papers", "index.html");
const read = (p) => fs.readFileSync(p, "utf8");
const errors = [];

if (!fs.existsSync(archivePath)) {
  throw new Error(`Rendered Papers archive not found: ${archivePath}`);
}
const html = read(archivePath);

function section(id) {
  // Nested portfolio cards are articles, not sections.
  const match = html.match(new RegExp(`<section\\b[^>]*\\bid=["']${id}["'][^>]*>([\\s\\S]*?)<\\/section>`, "i"));
  if (!match) {
    errors.push(`Missing rendered section #${id}`);
    return "";
  }
  return match[1];
}

function countCards(markup) {
  return (markup.match(/<article\b[^>]*class=["'][^"']*\bportfolio-card\b/g) || []).length;
}

const submitted = section("submitted-manuscripts");
const sectionIds = ["submitted-manuscripts", "published-technical-articles", "working-drafts", "internal-research-papers"];
const sectionPositions = sectionIds.map((id) => html.indexOf('id="' + id + '"'));
if (
  sectionPositions.some((position) => position < 0) ||
  sectionPositions[0] >= sectionPositions[1] ||
  sectionPositions[1] >= sectionPositions[2] ||
  sectionPositions[2] >= sectionPositions[3]
) {
  errors.push("Papers sections must be ordered Submitted → Published Articles → Research Notes → Internal Research");
}
const drafts = section("working-drafts");
const internalResearch = section("internal-research-papers");
const actualInternalResearch = countCards(internalResearch);
const actualSubmitted = countCards(submitted);
const actualDrafts = countCards(drafts);
const published = section("published-technical-articles");
const actualPublished = countCards(published);
const maxcutRoute = "/papers/hyperplane-sweep-rounding-max-cut.html";
const maxcutPdf = "papers/hyperplane-sweep-rounding-max-cut.pdf";
const maxcutImage = "assets/img/portfolio/maxcut-six-evaluations-mean.png";
if (
  !submitted.includes(maxcutRoute) ||
  drafts.includes(maxcutRoute) ||
  published.includes(maxcutRoute) ||
  !submitted.includes("Applied Soft Computing") ||
  !submitted.includes("Under Review")
) {
  errors.push("Max-Cut manuscript must appear only among submitted manuscripts with its review status.");
}
if (!fs.existsSync(path.join(site, "papers", "hyperplane-sweep-rounding-max-cut.html")) || !submitted.includes("/" + maxcutImage)) {
  errors.push("Max-Cut manuscript detail or original convergence figure missing.");
}
for (const location of [path.resolve(maxcutPdf), path.join(site, maxcutPdf)]) {
  if (
    !fs.existsSync(location) ||
    createHash("sha256").update(fs.readFileSync(location)).digest("hex") !== "60ebaf338db4ec4b2a46039a67b271d16bf330c02700a2ebc686d7701888ee67"
  ) {
    errors.push("Max-Cut manuscript PDF missing or changed: " + location);
  }
}
const articlePagePath = path.join(site, "articles", "abaquant-finanzas-matematicas.html");
const articleImg = "assets/img/portfolio/abaquant-la-catarina-article.avif";
const articleLink = "/articles/abaquant-finanzas-matematicas.html";
const officialArticle = "https://lacatarina.udlap.mx/2026/10/abaquant-finanzas-matematicas-valuacion-y-gestion-del-riesgo/";
const interactivePagePath = path.join(site, "articles", "the-empty-space-that-makes-a-network.html");
const interactiveImage = "assets/img/portfolio/proximitygraphs-empty-space-compare.svg";
const interactiveLink = "/articles/the-empty-space-that-makes-a-network.html";
const authorPreview = "https://heri-espino.github.io/proximitygraphs-siam-figures/article.html";
const steppingStoneLink = "/papers/stepping-stone.html";
const steppingStoneDoi = "10.1016/j.comgeo.2026.102287";
if (
  actualPublished !== expectedPublished ||
  !published.includes(articleLink) ||
  !published.includes(interactiveLink) ||
  !published.includes(steppingStoneLink)
) {
  errors.push(
    `Expected ${expectedPublished} published/writing entries (Elsevier journal, La Catarina article, author-hosted draft), rendered ${actualPublished}`
  );
}
if (submitted.includes(steppingStoneLink) || !published.includes("Peer-reviewed journal article")) {
  errors.push("Published Elsevier Stepping-Stone article must not be listed as a pending submission");
}
const steppingStonePath = path.join(site, "papers", "stepping-stone.html");
if (
  !fs.existsSync(steppingStonePath) ||
  !read(steppingStonePath).includes(steppingStoneDoi) ||
  !read(steppingStonePath).includes("https://www.sciencedirect.com/science/article/pii/S0925772126000453")
) {
  errors.push("Stepping-Stone journal detail must include publisher link and official DOI");
}
if (!published.includes("/" + articleImg)) {
  errors.push("Published AbaQuant card lacks user-uploaded article image");
}
for (const imgPath of [path.resolve(articleImg), path.join(site, articleImg)]) {
  if (!fs.existsSync(imgPath)) errors.push(`AbaQuant article image missing: ${imgPath}`);
}
if (!fs.existsSync(articlePagePath)) {
  errors.push(`AbaQuant detail page not rendered: ${articlePagePath}`);
} else {
  const detail = read(articlePagePath);
  if (!detail.includes(officialArticle) || !detail.includes("/" + articleImg) || !detail.includes("Owen Paredes Conde")) {
    errors.push("AbaQuant detail page lost its original publication, coauthor or image preview");
  }
}
if (!published.includes("/" + interactiveImage)) {
  errors.push("Interactive technical writing card lacks its original Gabriel/RNG comparison figure");
}
for (const imagePath of [path.resolve(interactiveImage), path.join(site, interactiveImage)]) {
  if (!fs.existsSync(imagePath) || !read(imagePath).includes("<svg")) {
    errors.push(`Original interactive technical writing SVG missing: ${imagePath}`);
  }
}
if (!fs.existsSync(interactivePagePath)) {
  errors.push(`Interactive feature detail page not rendered: ${interactivePagePath}`);
} else {
  const detail = read(interactivePagePath);
  if (
    !detail.includes(authorPreview) ||
    !detail.includes("Héctor Maravillo") ||
    !detail.includes("/" + interactiveImage) ||
    !detail.includes("not been submitted")
  ) {
    errors.push("Interactive feature detail must preserve authors, actual preview and unsubmitted editorial status");
  }
}
if (!published.includes("Author-hosted preview")) {
  errors.push("Interactive technical writing must not be mistaken for a published SIAM News article");
}

// The owner-supplied CSDA PDF must be published byte-for-byte unchanged.
const csdaRoute = "/papers/spectral-algorithms-pls-selection.html";
const csdaPdf = "papers/espino_2026_spectral-algorithms-pls-selection.pdf";
const csdaImage = "assets/img/portfolio/csda-spectral-pls-noisy-sine.png";
const csdaDetail = path.join(site, csdaRoute.slice(1));
if (
  !submitted.includes(csdaRoute) ||
  !submitted.includes("Computational Statistics") ||
  !submitted.includes("Under Review") ||
  !submitted.includes("/" + csdaImage) ||
  drafts.includes(csdaRoute) ||
  published.includes(csdaRoute)
) {
  errors.push("CSDA paper must appear only among submitted manuscripts with its figure preview.");
}
if (!fs.existsSync(csdaDetail) || !read(csdaDetail).includes(csdaPdf) || !read(csdaDetail).includes("Daniela Cortés-Toto")) {
  errors.push("CSDA detail page must preserve PDF and author credit.");
}
for (const loc of [path.resolve(csdaPdf), path.join(site, csdaPdf)]) {
  if (
    !fs.existsSync(loc) ||
    createHash("sha256").update(fs.readFileSync(loc)).digest("hex") !== "abe207ca4cd70b858868f88590e3f20536ac2062eeca8661b6359eb846bf8c58"
  ) {
    errors.push("CSDA original PDF missing or checksum changed: " + loc);
  }
}
for (const loc of [path.resolve(csdaImage), path.join(site, csdaImage)]) {
  if (!fs.existsSync(loc)) errors.push("CSDA figure preview missing: " + loc);
}
if (actualSubmitted !== expectedSubmitted) {
  errors.push(`Expected ${expectedSubmitted} submitted cards, rendered ${actualSubmitted}`);
}
if (actualDrafts !== expectedDrafts) {
  errors.push(`Expected ${expectedDrafts} visible research-notes/lecture/tutorial cards, rendered ${actualDrafts}`);
}
if (!drafts.includes(`(${expectedDrafts})`)) {
  errors.push(`Research-notes heading does not report (${expectedDrafts})`);
}
if (actualInternalResearch !== expectedInternalResearch || !internalResearch.includes(`(${expectedInternalResearch})`)) {
  errors.push(`Expected ${expectedInternalResearch} internal research paper cards, rendered ${actualInternalResearch}`);
}
if (html.includes('id="featured-working-draft"')) {
  errors.push("The six research materials must be in Working Drafts, not a featured section");
}

for (const slug of slugs) {
  const url = `/papers/${slug}.html`;
  const pagePath = path.join(site, "papers", `${slug}.html`);
  const sourcePath = path.resolve("_pages", "papers", `${slug}.md`);
  const isJfm = slug === "posterior-integration-volatility-wti-asian-options";
  const imagePrefix = isJfm ? "/assets/img/portfolio/jfm-posterior-integration" : `/assets/img/portfolio/pdf-page-shots/${slug}`;
  const cardImage = imagePrefix + (isJfm ? "-figure.webp" : "-figure.avif");
  const detailImage = imagePrefix + (isJfm ? "-first-page.webp" : "-first.avif");
  const archiveSection = isJfm ? submitted : drafts;
  const pdfUrl = `/papers/${pdfs[slug]}`;
  const pdfSource = path.resolve("papers", pdfs[slug]);
  const pdfOutput = path.join(site, "papers", pdfs[slug]);
  for (const pdfPath of [pdfSource, pdfOutput]) {
    if (!fs.existsSync(pdfPath)) {
      errors.push(`Missing source or built PDF: ${pdfPath}`);
      continue;
    }
    const fd = fs.openSync(pdfPath, "r");
    const magic = Buffer.alloc(5);
    fs.readSync(fd, magic, 0, magic.length, 0);
    fs.closeSync(fd);
    if (fs.statSync(pdfPath).size < 10_000 || magic.toString() !== "%PDF-") {
      errors.push(`Missing or invalid PDF header: ${pdfPath}`);
    }
  }

  if (hiddenSlugs.has(slug)) {
    if (html.includes(`href="${url}"`)) {
      errors.push(`Hidden source paper still appears in Papers archive: ${url}`);
    }
  } else if (!archiveSection.includes(url)) {
    errors.push(`Archive has not placed this entry in the correct submitted/draft section: ${url}`);
  }
  if (!fs.existsSync(pagePath)) {
    errors.push(`Jekyll did not generate ${pagePath} (check YAML front matter)`);
    continue;
  }
  const page = read(pagePath);
  if (!page.includes(pdfUrl)) errors.push(`Detail page lacks published PDF link: ${slug}`);
  if (!page.includes("portfolio-detail") || !page.includes(detailImage)) {
    errors.push(`Rendered detail page lacks the first-page preview: ${slug}`);
  }
  if (!hiddenSlugs.has(slug) && !archiveSection.includes(cardImage)) {
    errors.push(`Visible paper card lacks its figure-page screenshot: ${slug}`);
  }
  if (isJfm) {
    const supplement = "when-does-posterior-integration-change-option-values-supplement.pdf";
    const supplementImage = "/assets/img/portfolio/jfm-posterior-integration-supplement-first-page.webp";
    const expectedHashes = {
      [pdfs[slug]]: "5f5063654bc62c0aab51f3620e90ab9292214dd72cdae421c4bca0ebe3986043",
      [supplement]: "edf24cf45fbc5678911608f12b19069473d29455985b5a5c2e3fc323d5ca4111",
    };
    for (const [name, expectedHash] of Object.entries(expectedHashes)) {
      for (const location of [path.resolve("papers", name), path.join(site, "papers", name)]) {
        if (!fs.existsSync(location)) {
          errors.push(`Missing JFM source or built PDF: ${location}`);
          continue;
        }
        const digest = createHash("sha256").update(fs.readFileSync(location)).digest("hex");
        if (digest !== expectedHash) errors.push(`JFM PDF content checksum changed: ${location}`);
      }
    }
    for (const imagePath of [
      "assets/img/portfolio/jfm-posterior-integration-figure.webp",
      "assets/img/portfolio/jfm-posterior-integration-first-page.webp",
      "assets/img/portfolio/jfm-posterior-integration-supplement-first-page.webp",
    ]) {
      if (!fs.existsSync(imagePath) || !fs.existsSync(path.join(site, imagePath))) {
        errors.push(`Missing source or built JFM preview: ${imagePath}`);
      }
    }
    if (!page.includes(supplement) || !page.includes(supplementImage)) {
      errors.push("JFM detail page must contain the supplementary PDF and its first-page screenshot");
    }
    if (!submitted.includes("Submitted to The Journal of Futures Markets")) {
      errors.push("JFM must be explicitly submitted, not an unverified draft");
    }
  }
  if (!fs.existsSync(sourcePath)) {
    errors.push(`Markdown source missing: ${sourcePath}`);
  } else {
    const frontMatter =
      read(sourcePath)
        .split(/^---\s*$/m)
        .slice(1, 2)[0] ?? "";
    if (!frontMatter.includes(`pdf: ${pdfUrl}`)) errors.push(`Source page PDF mapping missing: ${slug}`);
    if (
      !frontMatter.includes("portfolio_type: paper") ||
      !frontMatter.includes(`permalink: ${url}`) ||
      frontMatter.includes("\\ndetail_image:") ||
      frontMatter.includes("\\ndetail_image_alt:")
    ) {
      errors.push(`Invalid paper front matter or literal escaped newlines: ${slug}`);
    }
  }
}

// A separate Notes category was retired. Both mathematical note records
// must now appear in the dedicated Research Notes section, retaining the old URL.
for (const [url, title] of [
  ["/papers/handwritten-trend-estimation-notes.html", "Handwritten Notes on Penalized Trend Estimation"],
  ["/notes/random-variables-as-vectors.html", "Random Variables as Vectors"],
]) {
  const dest = path.join(site, url.replace(/^\//, ""));
  if (!drafts.includes(`href="${url}"`) || !fs.existsSync(dest) || !read(dest).includes(title)) {
    errors.push(`Research Notes record missing from visible working drafts or detail pages: ${url}`);
  }
}
// Preserve the notebook's three distinct public assets and its PDF button.
// This asserts the built archive/detail HTML and published static PDF, not just YAML.
const trendNotebookDetails = path.join(site, "papers/handwritten-trend-estimation-notes.html");
const trendNotebookPdf = path.join(site, "notes/notes on trend estimation.pdf");
if (!drafts.includes("handwritten-trend-first-page.webp")) {
  errors.push("Handwritten trend-estimation card must use the PDF's first-page thumbnail.");
}
if (!fs.existsSync(trendNotebookPdf) || fs.statSync(trendNotebookPdf).size < 1_000_000) {
  errors.push("Full handwritten trend-estimation PDF must be copied into the public site.");
}
if (!fs.existsSync(trendNotebookDetails)) {
  errors.push("Handwritten trend-estimation detail page is missing.");
} else {
  const details = read(trendNotebookDetails);
  if (
    !details.includes("handwritten-trend-spectral-preview.webp") ||
    !details.includes("notes%20on%20trend%20estimation.pdf") ||
    !details.includes('target="_blank"') ||
    !details.includes("Open PDF")
  ) {
    errors.push("Notebook detail page must show the spectral preview and a new-tab PDF button.");
  }
}

for (const url of ["/papers/componentwise-knn-isomap-lecture.html", "/papers/maxcut-sdp-eva-clustering-tutorial.html"]) {
  if (!drafts.includes(`href="${url}"`) || internalResearch.includes(`href="${url}"`)) {
    errors.push(`Mathematical lecture/tutorial must remain in Research Notes, not internal papers: ${url}`);
  }
}
for (const url of [
  "/papers/academic-support-persistence-incentive.html",
  "/papers/mathematics-support-classroom-performance.html",
  "/papers/course-grades-comparability.html",
  "/papers/student-engagement-adaptation.html",
]) {
  const dest = path.join(site, url.replace(/^\//, ""));
  if (!internalResearch.includes(`href="${url}"`) || drafts.includes(`href="${url}"`) || !fs.existsSync(dest)) {
    errors.push(`Internal research paper is missing from its own section: ${url}`);
  }
}
const formerNotesArchive = path.join(site, "notes", "index.html");
if (!fs.existsSync(formerNotesArchive) || !read(formerNotesArchive).includes("standalone Notes archive has been retired")) {
  errors.push("Former /notes/ archive must retain a migration notice.");
}
if (html.includes('id="notes"') || html.includes('data-collection-label="Notes"')) {
  errors.push("Notes must not reappear as a separate Papers category.");
}

// The user hid six *listings*, not the underlying pages, PDFs or previews.
for (const [url, source] of hiddenRoutes) {
  const outputPage = path.join(site, url.replace(/^\//, ""));
  if (!fs.existsSync(source) || !read(source).includes("hide_from_papers: true")) {
    errors.push(`Hidden paper source/visibility flag missing: ${source}`);
  }
  if (!fs.existsSync(outputPage)) {
    errors.push(`Hidden paper detail URL was deleted rather than merely unlisted: ${url}`);
  }
  if (html.includes(`href="${url}"`)) {
    errors.push(`Hidden paper remains visible in Papers archive: ${url}`);
  }
}
const homepage = path.join(site, "index.html");
if (!fs.existsSync(homepage)) {
  errors.push("Homepage missing while checking hidden Papers previews");
} else {
  const homeHTML = read(homepage);
  if (homeHTML.includes('id="notes"') || homeHTML.includes("Browse the complete notes archive")) {
    errors.push("Homepage still renders the retired Notes section");
  }
  for (const [url] of hiddenRoutes) {
    if (homeHTML.includes(`href="${url}"`)) {
      errors.push(`Hidden paper is still promoted in homepage Papers section: ${url}`);
    }
  }
}

if (errors.length) {
  console.error("Rendered Papers archive contract failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(
  `Rendered Papers archive passed: ${actualSubmitted} submitted + ${actualPublished} published/writing + ${actualDrafts} research notes/teaching drafts + ${actualInternalResearch} internal research papers; six unlisted paper records preserved.`
);
