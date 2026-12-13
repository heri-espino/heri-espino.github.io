// Validate *rendered* discoverability artifacts after the Jekyll build.
// Run: node scripts/verify-public-profile.mjs [build-directory]
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const outputDir = process.argv[2] || "_site";
const read = (p) => fs.readFileSync(path.join(outputDir, p), "utf8");

const homepage = read("index.html");
const about = read("about-me/index.html");
const llms = read("llms.txt");
const catalog = JSON.parse(read("research-catalog.json"));
const index = read("research-index/index.html");
const sitemap = read("sitemap.xml");

const jsonLdById = (html, id) => {
  const match = html.match(new RegExp("<script\\b(?=[^>]*\\bid=[\"\\']" + id + "[\"\\'])[^>]*>([\\s\\S]*?)<\\/script>", "i"));
  assert(match, "Missing JSON-LD script: " + id);
  return JSON.parse(match[1]);
};

const person = jsonLdById(homepage, "academic-person-jsonld");
const profile = jsonLdById(about, "academic-profile-jsonld");
const expectedId = "https://heri-espino.github.io/#person";
assert.equal(person["@id"], expectedId, "Homepage canonical Person ID changed");
assert.equal(profile["@type"], "ProfilePage", "About page must identify itself as a ProfilePage");
assert.equal(profile.mainEntity["@id"], expectedId, "Profile must link to the canonical Person");
assert.equal(profile.mainEntity.name, "Heriberto Espino Montelongo");
assert(profile.mainEntity.alternateName.includes("Heriberto Espino-Montelongo"));
assert(profile.mainEntity.sameAs.some((url) => url.startsWith("https://orcid.org/")));
assert(profile.mainEntity.knowsAbout.length >= 5);

assert.equal(catalog.person.name, profile.mainEntity.name);
assert.equal(catalog.person["@id"], expectedId);
assert(catalog.person.alternate_names.includes("Heriberto Espino-Montelongo"));
assert.equal(catalog.person.public_profile, "https://heri-espino.github.io/about-me/");
assert(catalog.person.education.length === 2, "Degree programs must come from public CV");
assert.deepEqual(
  catalog.person.education.map((e) => e.date_display),
  ["Dec 2022 — Dec 2026", "Aug 2021 — May 2025"],
  "Published degree dates must match the owner-selected enrollment and completion dates"
);
assert(catalog.person.research_interests.length >= 5);

for (const token of [
  "Heriberto Espino Montelongo",
  "Heriberto Espino-Montelongo",
  "IMEF Universitario",
  "ProximityGraphs",
  "Under Review",
  "about-me/",
]) {
  assert(llms.includes(token), "Rendered llms.txt missing: " + token);
}
assert(!llms.includes("{{") && !llms.includes("{%"), "llms.txt contains unresolved Liquid markup");
assert(about.includes("IMEF Universitario"), "Public biography omits organization affiliation");
assert(index.includes("about-me/"), "Research index must link to expanded profile");
assert(sitemap.includes("/about-me/"), "Sitemap must advertise the profile");

const cvHtml = read("cv/index.html");
const talkHtml = read("academic-projects/proximity-graphs-asymptotics-presentation.html");
const smmUrl = "https://www.smm.org.mx/congreso/areas/platicas#:~:text=Heriberto%20Espino%20Montelongo";
assert(cvHtml.includes(smmUrl), "CV talk title must link to SMM listing with a speaker text fragment");
assert(cvHtml.includes("Official SMM listing · Talk 8744"), "CV talk must provide an official-programme link");
assert(cvHtml.includes("https://youtu.be/KjQFeBLJybw"), "CV talk must provide the verified recording");
assert(cvHtml.includes("Slides and presentation details"), "CV must preserve local presentation details");
assert(talkHtml.includes(smmUrl), "Talk detail must link to the SMM programme");
assert(talkHtml.includes("youtube-nocookie.com/embed/KjQFeBLJybw"), "Talk detail must embed official video");
assert(talkHtml.includes("espino_2026_proximity-graphs-asymptotics-presentation.pdf"), "Talk detail must retain PDF action");

const cvRecord = read("cv/index.html");
const riskRecord = read("projects/latent-risk-us-market.html");
for (const removed of [
  "studied tutoring–grade associations in 6,627 students",
  "clustered grade distributions using KS-derived features",
  "authored LaTeX lectures for linear algebra students",
  "normalized 100 news items per ticker",
]) {
  assert(!cvRecord.includes(removed), "Outdated owner-corrected CV claim remains: " + removed);
}
for (const required of [
  "Dockerized Airflow ETL into PostgreSQL for arbitrary tickers",
  "Slides: authored full-course LaTeX Beamer decks on systems of linear equations.",
  "Topics: vector spaces, linear transformations, eigenvalues, and complex numbers.",
  "Teaching: presented the slides, incorporated feedback, and revised materials.",
  "Jan 2026 — Mar 2026",
  "top 10 Putnam representatives in 2024.",
  "top 10 Putnam representatives in 2025.",
  "https://maa.org/news/results-of-the-85th-william-lowell-putnam-mathematical-competition/",
]) {
  assert(cvRecord.includes(required), "Owner-corrected CV record missing: " + required);
}
assert(
  cvRecord.includes("created the business's websites") || cvRecord.includes("created the business&#39;s websites"),
  "Paletas Loreto website-development work missing"
);
const cvSection = (name) => {
  const start = cvRecord.indexOf('data-cv-section="' + name + '"');
  assert(start >= 0, "CV section not found: " + name);
  const end = cvRecord.indexOf("</section>", start);
  assert(end > start, "CV section markup not closed: " + name);
  return cvRecord.slice(start, end);
};
const centerRoles = [...cvSection("professional-experience").matchAll(/<article\b[\s\S]*?<\/article>/g)]
  .map((match) => match[0])
  .filter((record) => record.includes("Mathematics Learning Center"));
assert.equal(centerRoles.length, 2, "Expected two Mathematics Learning Center roles");
for (const [index, role, date] of [
  [0, "Lead Research Data Scientist", "Aug 2026 — Present"],
  [1, "Research Data Scientist", "Aug 2025 — Jul 2026"],
]) {
  assert(centerRoles[index].includes('class="cv-entry-role">' + role + "</span>"), "Missing Mathematics Learning Center role: " + role);
  assert(centerRoles[index].includes('class="cv-date">' + date + "</span>"), "Incorrect Mathematics Learning Center dates: " + role);
}
const manuscripts = cvSection("manuscripts");
assert(
  manuscripts.includes("Hyperplane sweep rounding for the maximum cut problem") &&
    manuscripts.includes("Applied Soft Computing") &&
    manuscripts.includes("Under Review") &&
    manuscripts.includes("First Author") &&
    manuscripts.includes("hyperplane-sweep-rounding-max-cut.pdf"),
  "Max-Cut first-author manuscript under review missing from CV"
);
assert(
  manuscripts.includes("Spectral algorithms for smoothness-indexed penalized least-squares selection") &&
    manuscripts.includes("Computational Statistics") &&
    manuscripts.includes("Dec 2026") &&
    manuscripts.includes("espino_2026_spectral-algorithms-pls-selection.pdf"),
  "CSDA manuscript missing from CV"
);
const awards = cvSection("awards");
assert.equal((awards.match(/>Academic Scholarship<\/span>/g) || []).length, 2, "Both degree scholarships must appear under Honours and Awards");
const firstHonours = [...awards.matchAll(/<article\b[\s\S]*?<\/article>/g)].slice(0, 4).map((match) => match[0]);
assert.equal(firstHonours.length, 4, "Expected four leading honours");
for (const [index, year] of [
  [0, "2024"],
  [1, "2025"],
]) {
  const record = firstHonours[index];
  assert(record.includes("William Lowell Putnam Mathematical Competition"), "Missing Putnam selection honour");
  assert(record.includes("Selected Representative") && record.includes('class="cv-date">Dec ' + year + "</span>"), "Incorrect Putnam date");
  assert(record.includes("top 10 Putnam representatives in " + year + "."), "Missing year-specific selection");
  assert(!record.includes("maa.org/news/"), "Putnam honours must omit edition links");
  assert.equal(record.includes("Inaugural Mexican Cohort"), year === "2024", "Only the inaugural year should use the cohort label");
}
assert(firstHonours[2].includes("Actuarial Science") && firstHonours[3].includes("Data Science"), "Scholarship order must follow Putnam");
assert(
  firstHonours.every((record) => record.includes('class="cv-location">Puebla, Mexico</span>')),
  "All four leading honours must show Puebla, Mexico"
);
assert.equal((awards.match(/data-cv-scholarship-key="/g) || []).length, 2, "Scholarships must be linked to degree editor");
assert(firstHonours[2].includes('class="cv-date">Aug 2021 — May 2025</span>'), "Actuarial scholarship must match its degree completion");
assert(firstHonours[3].includes('class="cv-date">Aug 2021 — Dec 2026</span>'), "Data Science scholarship must match its degree completion");
const competitionRecords = [...cvSection("selected-extracurricular-activities").matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
for (const [title, date] of [
  ["William Lowell Putnam Mathematical Competition", "Dec 2024, Dec 2025"],
  ["Olimpiada Mexicana Universitaria de Matemáticas (OMUM)", "Jun 2025, May 2026"],
]) {
  const record = competitionRecords.find((item) => item.includes(title));
  assert(record && record.includes(date) && record.includes("Competitor"), "Missing official competition name or dates: " + title);
  assert(record.includes(">" + title + "</span>"), "Official competition name must be visible, not only in metadata: " + title);
}
assert(
  cvSection("selected-extracurricular-activities").includes("solved undergraduate problems using rigorous proof techniques"),
  "Putnam activity must describe problem solving"
);
const oimu = [...cvSection("selected-extracurricular-activities").matchAll(/<article\b[\s\S]*?<\/article>/g)]
  .map((match) => match[0])
  .find((record) => record.includes("XXIX Olimpiada Iberoamericana de Matemática Universitaria (OIMU)"));
assert(
  oimu && oimu.includes("Dec 2026") && oimu.includes("Competitor") && oimu.includes("https://oimu.eventos.cimat.mx/"),
  "OIMU December 2026 participation must appear in extracurricular activities"
);
assert(cvRecord.includes("enable retrieval-augmented generation over organized research papers"), "Docling Math RAG objective missing");
assert(cvRecord.includes('id="cv-short-skills"'), "Short Skills control missing");
assert(!cvSection("education").includes("Scholarship: 40%"), "Scholarships must not be repeated under Education");
const skills = cvSection("technical-skills");
for (const keyword of ["Cloud Composer", "Microsoft Office", "Mapper", "Financial Forecasting", "Languages"]) {
  assert(skills.includes(keyword), "Complete master Skills keyword missing: " + keyword);
}
assert(cvSection("leadership").includes("IMEF Universitario Membership"), "IMEF must appear under Leadership");
assert(!cvSection("selected-extracurricular-activities").includes("IMEF Universitario Membership"), "IMEF must not remain extracurricular");
// Independent research has source links, not a fictitious affiliation or
// a redundant styled explanation row in the CV and its printable clone.
assert(!cvRecord.includes('class="cv-context"'), "Standalone research context must not render in the CV");
assert(!cvRecord.includes("Independent research software · numerical validation"), "Remove redundant Stepping-Stone explanation");
assert(cvRecord.includes("Stepping-Stone Volume Validation"), "Keep independent research record");
assert(
  cvRecord.includes('href="https://github.com/heri-espino/Stepping-Stone-Volume-Constants"'),
  "Stepping-Stone GitHub source link must survive context removal"
);
assert(riskRecord.includes("Jan–Mar 2026"), "Latent-risk project date not synchronized");

assert(cvRecord.replace(/<[^>]+>/g, "").includes("First Author · Published Technical Article"), "AbaQuant must indicate first author");
assert(
  !cvRecord.includes("Technical writing: coauthored an AbaQuant article with Owen Paredes Conde."),
  "Remove redundant coauthoring bullet from the CV"
);
console.log("Verified profile HTML/JSON-LD, biography, identity aliases, llms.txt, catalog, and sitemap.");
