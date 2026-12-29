const { test, expect } = require("@playwright/test");
const { preparePage, stabilizeVisuals } = require("./helpers");

test("CV optional phone is temporary and appears in reading, paper and print", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  const input = page.locator("#cv-phone");
  const source = page.locator("#cv-document .cv-contact-phone");
  const preview = page.locator("#cv-paged-preview .cv-contact-phone");
  const number = "+1 202 555 0100";
  await expect(input).toHaveValue("");
  await expect(source).toBeHidden();
  await input.fill(number);
  await expect(source).toBeVisible();
  await expect(source).toHaveText(number);
  await page.locator("#cv-preview").click();
  await expect(preview).toBeVisible();
  await expect(preview).toHaveText(number);
  await page.locator("#cv-template").selectOption("harvard");
  await expect(preview).toHaveText(number);
  await page.locator("#cv-print-options > summary").click();
  const showContact = page.locator('[data-cv-print-toggle="contact"]');
  await showContact.uncheck();
  await expect(preview).toBeHidden();
  await showContact.check();
  await expect(preview).toBeVisible();
  expect(
    await page.evaluate((value) => [JSON.stringify(localStorage), JSON.stringify(sessionStorage)].some((storage) => storage.includes(value)), number)
  ).toBe(false);

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(preview).toBeVisible();
  await expect(preview).toHaveText(number);
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await input.fill("   ");
  await expect(preview).toBeHidden();
  await input.fill(number);
  await page.locator("#cv-reset").click();
  await expect(input).toHaveValue("");
  await expect(source).toBeHidden();
  await input.fill(number);
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await expect(input).toHaveValue("");
  await expect(source).toBeHidden();
});

test("CV research profile connects mathematics, models and communication in print", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const header = page.locator("#cv-document .cv-intro");
  const profile = header.locator(".cv-research-profile");
  const expectedFragments = [
    "formulating research questions",
    "mathematical theory",
    "computational implementation",
    "statistical and optimization models",
    "reproducible experiments",
    "informed decisions",
    "scientific writing, visualization, and presentations",
  ];
  await expect(profile).toHaveCount(1);
  for (const fragment of expectedFragments) await expect(profile).toContainText(fragment);
  expect(await profile.evaluate((node) => getComputedStyle(node).color)).toBe(await header.evaluate((node) => getComputedStyle(node).color));
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  const preview = page.locator("#cv-paged-preview .cv-intro .cv-research-profile");
  await expect(preview).toHaveCount(1);
  await expect(preview).toContainText("informed decisions");

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  const printed = page.locator("#cv-paged-preview .cv-intro .cv-research-profile");
  await expect(printed).toHaveCount(1);
  await expect(printed).toContainText("scientific writing, visualization, and presentations");
  await expect(page.locator("#cv-document")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
});

test("CV introductory description supports multiline edits, reload, print and reset", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });

  const profile = page.locator("#cv-document .cv-research-profile");
  const published = await profile.textContent();
  await expect(profile).toContainText("formulating research questions");
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-profile-editor > summary").click();
  const input = page.locator("#cv-profile-text");
  await expect(input).toHaveValue(published);

  // Arbitrary multiline copy is literal text, not markup.
  const custom = "I study stochastic geometry and mathematical models.\n\nI implement algorithms and present results.";
  await input.fill(custom);
  await expect(profile).toHaveText(custom);
  await expect.poll(async () => profile.evaluate((node) => getComputedStyle(node).whiteSpace)).toBe("pre-wrap");
  expect(await page.evaluate(() => localStorage.getItem("cv-profile-text-v1"))).toBe(custom);

  await page.locator("#cv-preview").click();
  const paper = page.locator("#cv-paged-preview .cv-intro .cv-research-profile");
  await expect(paper).toHaveCount(1);
  await expect(paper).toHaveText(custom);

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("#cv-document")).toBeHidden();
  await expect(page.locator("#cv-paged-preview .cv-intro .cv-research-profile")).toHaveText(custom);
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));

  await page.reload({ waitUntil: "networkidle" });
  await expect(profile).toHaveText(custom);
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-profile-editor > summary").click();
  await expect(input).toHaveValue(custom);

  // Untrusted input cannot create elements or execute event handlers.
  const html = "<img src=x onerror=alert(1)>\n<i>plain text</i>";
  await input.fill(html);
  await expect(profile).toHaveText(html);
  await expect(profile.locator("img, i")).toHaveCount(0);

  // A blank override intentionally hides the description until reset.
  await input.fill("");
  await expect(profile).toHaveText("");
  expect(await page.evaluate(() => localStorage.getItem("cv-profile-text-v1"))).toBe("");

  await page.locator("#cv-reset").click();
  await expect(input).toHaveValue(published);
  await expect(profile).toHaveText(published);
  expect(await page.evaluate(() => localStorage.getItem("cv-profile-text-v1"))).toBeNull();
});

test("CV uses the same eight concise research bullets in reading, paper and print", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const professional = page.locator('#cv-document [data-cv-section="professional-experience"]');
  const experiences = professional.locator("[data-cv-record]");
  await expect(experiences).toHaveCount(6);
  const expectCenterRoles = async (root) => {
    const centerRoles = root.locator("[data-cv-record]").filter({ hasText: "Mathematics Learning Center" });
    await expect(centerRoles).toHaveCount(2);
    await expect(centerRoles.locator(".cv-entry-role")).toHaveText(["Lead Research Data Scientist", "Research Data Scientist"]);
    await expect(centerRoles.locator(".cv-date")).toHaveText(["Aug 2026 — Present", "Aug 2025 — Jul 2026"]);
  };
  await expectCenterRoles(professional);
  const independent = experiences.first();
  await expect(independent).toContainText("Independent Researcher");
  await expect(independent).toContainText("Scientific Software Developer");
  const expected = [
    "Areas: Stochastic/computational geometry, ML interpretability, quant finance.",
    "Publication: Elsevier Computational Geometry; five other journal submissions.",
    "Ongoing: TrendEstimation (penalized least squares) and Max-Cut/Max-k-Cut SDP.",
    "Software: Built AbaQuant; co-maintained ProximityGraphs and SDP workflows.",
    "Tooling: Docling Math (PDF processing) and AwesomeFigures (visualization).",
    "Writing: La Catarina publication and interactive ProximityGraphs author draft.",
    "Reproducibility: Python, Git, tests, CI; selected PyPI and Zenodo DOI releases.",
    "Coordination: Convened meetings, reports, presentations, progress and feedback.",
  ];
  const researchBullets = independent.locator(".cv-highlights li");
  await expect(researchBullets).toHaveText(expected);
  await expect(independent.locator(".cv-highlight-detailed, .cv-highlight-condensed")).toHaveCount(0);
  await expect(independent.locator(".cv-organization")).toHaveCount(0);
  await expect(independent.locator('.cv-links a[href="https://heri-espino.github.io/papers/"]')).toHaveCount(1);
  await expect(independent.locator('.cv-links a[href="https://github.com/heri-espino"]')).toHaveCount(1);
  const softwareRecords = page.locator('#cv-document [data-cv-section="programming-experience"] [data-cv-record]');
  for (const name of ["AbaQuant", "ProximityGraphs", "Trend Estimation", "AwesomeFigures", "Docling Math"]) {
    await expect(softwareRecords.filter({ hasText: name }).first()).toHaveCount(1);
  }
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  const paper = page.locator("#cv-paged-preview");
  await expectCenterRoles(paper);
  const paperEntry = paper.locator("[data-cv-record]").filter({ hasText: "Independent Researcher" }).first();
  await expect(paperEntry.locator(".cv-highlights li")).toHaveText(expected);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("#cv-document")).toBeHidden();
  await expectCenterRoles(paper);
  const printEntry = paper.locator("[data-cv-record]").filter({ hasText: "Independent Researcher" }).first();
  await expect(printEntry.locator(".cv-highlights li")).toHaveText(expected);
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
});

test("Papers separates unsubmitted research notes from internal research studies", async ({ page }) => {
  await page.goto("/al-folio/papers/", { waitUntil: "networkidle" });
  const ids = ["submitted-manuscripts", "published-technical-articles", "working-drafts", "internal-research-papers"];
  const sections = page.locator(".papers-archive > section[data-portfolio-section]");
  await expect(sections).toHaveCount(4);
  expect(await sections.evaluateAll((nodes) => nodes.map((n) => n.id))).toEqual(ids);
  const drafts = page.locator("#working-drafts");
  const internal = page.locator("#internal-research-papers");
  await expect(drafts.locator(".portfolio-card")).toHaveCount(4);
  await expect(internal.locator(".portfolio-card")).toHaveCount(4);
  for (const href of [
    "/al-folio/papers/handwritten-trend-estimation-notes.html",
    "/al-folio/notes/random-variables-as-vectors.html",
    "/al-folio/papers/componentwise-knn-isomap-lecture.html",
    "/al-folio/papers/maxcut-sdp-eva-clustering-tutorial.html",
  ]) {
    await expect(drafts.locator(`a[href="${href}"]`).first()).toHaveCount(1);
    await expect(internal.locator(`a[href="${href}"]`)).toHaveCount(0);
  }
  for (const href of [
    "/al-folio/papers/academic-support-persistence-incentive.html",
    "/al-folio/papers/mathematics-support-classroom-performance.html",
    "/al-folio/papers/course-grades-comparability.html",
    "/al-folio/papers/student-engagement-adaptation.html",
  ]) {
    await expect(internal.locator(`a[href="${href}"]`).first()).toHaveCount(1);
    await expect(drafts.locator(`a[href="${href}"]`)).toHaveCount(0);
  }
  await expect(page.locator("#submitted-manuscripts .portfolio-card")).toHaveCount(5);
  await expect(page.locator("#published-technical-articles .portfolio-card")).toHaveCount(3);
});

test("Elsevier journal publication remains in CV Manuscripts with concise DOI and portfolio links", async ({ page }) => {
  const doi = "10.1016/j.comgeo.2026.102287";
  const doiUrl = "https://doi.org/" + doi;
  const journalUrl = "https://www.sciencedirect.com/science/article/pii/S0925772126000453";
  await page.goto("/al-folio/papers/", { waitUntil: "networkidle" });
  const submitted = page.locator("#submitted-manuscripts");
  const published = page.locator("#published-technical-articles");
  const journalCard = published.locator(".portfolio-card").filter({
    hasText: "Geometry and Volume of Stepping-Stone Diversion Neighborhoods",
  });
  await expect(journalCard).toHaveCount(1);
  await expect(journalCard).toContainText("Published");
  await expect(journalCard).toContainText("Peer-reviewed journal article");
  await expect(submitted).not.toContainText("Stepping-Stone Diversion Neighborhoods");
  await journalCard.locator("h3 a").click();
  await expect(page).toHaveURL((url) => url.pathname.endsWith("/papers/stepping-stone.html"));
  await expect(page.locator(".portfolio-detail")).toContainText(doi);
  await expect(page.locator('.portfolio-actions a[href="' + journalUrl + '"]')).toHaveCount(1);
  await expect(page.locator('.portfolio-actions a[href="' + doiUrl + '"]')).toHaveCount(1);
  await expect(page.locator(".portfolio-detail")).toContainText("Héctor Maravillo");

  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const source = page.locator('#cv-document [data-cv-section="manuscripts"]');
  const cvJournal = source.locator("[data-cv-record]").filter({
    hasText: "Stepping–Stone diversion neighborhoods",
  });
  await expect(cvJournal).toHaveCount(1);
  await expect(cvJournal.locator(".cv-entry-role")).toHaveText("First Author");
  await expect(cvJournal.locator(".cv-organization")).toHaveText("Elsevier · Computational Geometry");
  await expect(cvJournal.locator(".cv-date")).toHaveText("Nov 2026");
  await expect(cvJournal.locator(".cv-location")).toHaveCount(0);
  await expect(cvJournal.locator("h3 a")).toHaveAttribute("href", journalUrl);
  await expect(cvJournal.locator(".cv-links a")).toHaveCount(2);
  await expect(cvJournal.locator('.cv-links a[href="' + doiUrl + '"]')).toHaveText("DOI: " + doi);
  await expect(cvJournal.locator('.cv-links a[href="https://heri-espino.github.io/papers/stepping-stone.html"]')).toHaveText("Portfolio");
  await expect(page.locator('#cv-document [data-cv-section="published-articles-technical-writing"]')).not.toContainText(
    "Stepping–Stone diversion neighborhoods"
  );
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  await expect(page.locator("#cv-paged-preview")).toContainText(doi);
  await expect(page.locator("#cv-paged-preview")).toContainText("10.5281/zenodo.21291269");
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("#cv-paged-preview")).toContainText(doi);
  await expect(page.locator("#cv-paged-preview")).toContainText("10.5281/zenodo.21291269");
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
});

test("Papers and CV list the ProximityGraphs author-hosted feature with the AbaQuant article", async ({ page }) => {
  await page.goto("/al-folio/papers/", { waitUntil: "networkidle" });
  const technical = page.locator("#published-technical-articles");
  await expect(technical.locator(".portfolio-card")).toHaveCount(3);
  const feature = technical.locator(".portfolio-card").filter({ hasText: "The Empty Space That Makes a Network" });
  const aba = technical.locator(".portfolio-card").filter({ hasText: "AbaQuant" });
  await expect(feature).toHaveCount(1);
  await expect(aba).toHaveCount(1);
  await expect(feature).toContainText("Author-hosted preview");
  await expect(feature.locator(".portfolio-card-image img")).toHaveAttribute("src", new RegExp("proximitygraphs-empty-space-compare.svg"));
  await feature.locator("h3 a").click();
  await expect(page).toHaveURL((url) => url.pathname.endsWith("/articles/the-empty-space-that-makes-a-network.html"));
  await expect(page.locator(".portfolio-detail")).toContainText("Héctor Maravillo");
  await expect(page.locator(".portfolio-detail")).toContainText("has not been submitted");
  await expect(page.locator('.portfolio-actions a[href="https://heri-espino.github.io/proximitygraphs-siam-figures/article.html"]')).toHaveCount(1);

  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const section = page.locator('#cv-document [data-cv-section="published-articles-technical-writing"]');
  await expect(section.locator("[data-cv-record]")).toHaveCount(2);
  const item = section.locator("[data-cv-record]").filter({ hasText: "The Empty Space That Makes a Network" });
  await expect(item).toContainText("First Author · Interactive Technical Feature");
  await expect(item).not.toContainText("Coauthored with Héctor Maravillo");
  // The title is intentionally clickable too; count just the explicit resource link.
  await expect(item.locator('.cv-links a[href="https://heri-espino.github.io/proximitygraphs-siam-figures/article.html"]')).toHaveCount(1);
  await expect(section).not.toContainText("Published by SIAM News");

  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  const paperItem = page.locator("#cv-paged-preview [data-cv-record]").filter({ hasText: "The Empty Space That Makes a Network" });
  await expect(paperItem).toHaveCount(1);
  await expect(paperItem.locator('.cv-links a[href="https://heri-espino.github.io/proximitygraphs-siam-figures/article.html"]')).toHaveCount(1);
});

test("publications Abs toggle opens and closes", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/publications/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const absButton = page.getByRole("button", { name: "Abs" }).first();
  await expect(absButton).toBeVisible();

  const panel = page.locator(".abstract.hidden").first();
  await absButton.click();
  await expect(panel).toHaveClass(/open/);

  await absButton.click();
  await expect(panel).not.toHaveClass(/open/);
});

test("publication popover works without bootstrap compat runtime", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/publications/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const popoverTrigger = page.locator('[data-toggle="popover"]').first();
  test.skip((await popoverTrigger.count()) === 0, "no popover trigger found in fixture data");

  await popoverTrigger.hover();
  await expect(page.locator(".af-popover")).toBeVisible();
});

test("mobile navbar can expand/collapse", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile-only navigation behavior");

  await preparePage(page, "light");
  await page.goto("/al-folio/", { waitUntil: "networkidle" });

  const toggle = page.locator(".navbar-toggler").first();
  await expect(toggle).toBeVisible();

  const nav = page.locator(".navbar-collapse").first();
  await toggle.click();
  await expect(nav).toHaveClass(/show/);

  await toggle.click();
  await expect(nav).not.toHaveClass(/show/);
});

test("repositories page renders external stat cards with deterministic fixtures", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/repositories/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const repoImages = page.locator('img[src*="github-readme-stats"], img[src*="github-profile-trophy"]');
  await expect(repoImages.first()).toBeVisible();

  const renderedCount = await repoImages.evaluateAll((images) => images.filter((img) => img.complete && img.naturalWidth > 0).length);
  expect(renderedCount).toBeGreaterThan(0);
});

test("blog pagination uses core Tailwind-native styling contract", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/blog/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const pagination = page.locator(".af-pagination");
  await expect(pagination.first()).toBeVisible();

  const pageLink = page.locator(".af-page-link").first();
  await expect(pageLink).toBeVisible();

  const styles = await pageLink.evaluate((node) => {
    const computed = window.getComputedStyle(node);
    return {
      borderTopWidth: computed.borderTopWidth,
      backgroundColor: computed.backgroundColor,
      paddingTop: computed.paddingTop,
      paddingLeft: computed.paddingLeft,
    };
  });

  expect(styles.borderTopWidth).not.toBe("0px");
  expect(styles.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(styles.paddingTop).not.toBe("0px");
  expect(styles.paddingLeft).not.toBe("0px");
});

test("navbar menu stays right-aligned on desktop pages", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "desktop-only alignment contract");

  await preparePage(page, "light");
  await page.goto("/al-folio/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const alignment = await page.evaluate(() => {
    const container = document.querySelector("#navbar .container");
    const menu = document.querySelector("#navbarNav .navbar-menu-list");
    if (!container || !menu) {
      return null;
    }
    const containerBox = container.getBoundingClientRect();
    const menuBox = menu.getBoundingClientRect();
    return {
      containerRight: containerBox.right,
      menuRight: menuBox.right,
    };
  });

  expect(alignment).not.toBeNull();
  expect(Math.abs(alignment.menuRight - alignment.containerRight)).toBeLessThanOrEqual(24);
});

test("navbar search button opens modal and toggle buttons use pointer cursor", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "navbar search/theme controls are collapsed under mobile menu");

  await preparePage(page, "light");
  await page.goto("/al-folio/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  await page.evaluate(() => {
    const ninjaKeys = document.querySelector("ninja-keys");
    if (!ninjaKeys || typeof ninjaKeys.open !== "function") {
      return;
    }
    ninjaKeys.__openCalled = false;
    const originalOpen = ninjaKeys.open.bind(ninjaKeys);
    ninjaKeys.open = () => {
      ninjaKeys.__openCalled = true;
      return originalOpen();
    };
  });

  await page.click("#search-toggle");
  const modalOpened = await page.evaluate(() => Boolean(document.querySelector("ninja-keys")?.__openCalled));
  expect(modalOpened).toBeTruthy();

  const searchCursor = await page.locator("#search-toggle").evaluate((el) => window.getComputedStyle(el).cursor);
  const themeCursor = await page.locator("#light-toggle").evaluate((el) => window.getComputedStyle(el).cursor);
  expect(searchCursor).toBe("pointer");
  expect(themeCursor).toBe("pointer");
});

test("related posts are wrapped in a valid list", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/blog/2023/tables/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const heading = page.getByRole("heading", { name: "Enjoy Reading This Article?" });
  await expect(heading).toBeVisible();

  const relatedList = heading.locator("xpath=following::ul[1]");
  await expect(relatedList).toBeVisible();
  await expect(relatedList.locator("li").first()).toBeVisible();

  const relatedLinkWeight = await relatedList
    .locator("a")
    .first()
    .evaluate((el) => Number.parseInt(window.getComputedStyle(el).fontWeight, 10) || 400);
  expect(relatedLinkWeight).toBeLessThanOrEqual(400);
});

test("inline code uses compact normal-weight typography", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/blog/2023/sidebar-table-of-contents/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const inlineCodeStyle = await page.evaluate(() => {
    const candidate = Array.from(document.querySelectorAll("main code, [role='main'] code")).find((el) => !el.closest("pre"));
    if (!candidate) {
      return null;
    }
    const computed = window.getComputedStyle(candidate);
    const numericWeight = Number.parseInt(computed.fontWeight, 10);
    return {
      fontSize: Number.parseFloat(computed.fontSize),
      fontWeight: Number.isNaN(numericWeight) ? (computed.fontWeight === "bold" ? 700 : 400) : numericWeight,
    };
  });

  expect(inlineCodeStyle).not.toBeNull();
  expect(inlineCodeStyle.fontSize).toBeLessThan(16);
  expect(inlineCodeStyle.fontWeight).toBeLessThanOrEqual(400);
});

test("project cards hover with upward lift animation", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "hover-specific assertion is desktop-only");

  await preparePage(page, "light");
  await page.goto("/al-folio/projects/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const card = page.locator(".projects .hoverable").first();
  await expect(card).toBeVisible();

  const before = await card.boundingBox();
  await card.hover();
  await page.waitForTimeout(150);
  const after = await card.boundingBox();

  expect(before).not.toBeNull();
  expect(after).not.toBeNull();
  expect(after.y).toBeLessThan(before.y);
});

test("teaching calendar toggle has pointer cursor and toggles calendar visibility", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/teaching/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const button = page.locator("#calendar-toggle-btn");
  await expect(button).toBeVisible();

  const buttonStyles = await button.evaluate((el) => {
    const computed = window.getComputedStyle(el);
    return { cursor: computed.cursor, fontSize: computed.fontSize };
  });
  expect(buttonStyles.cursor).toBe("pointer");
  expect(Number.parseFloat(buttonStyles.fontSize)).toBeGreaterThan(12);

  await button.click();
  await expect(page.locator("#calendar-container")).toBeVisible();
  await expect(button).toContainText("Hide Calendar");
});

test("toc sidebar renders with tocbot styling and data-toc-text label", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "TOC sidebar is hidden on mobile viewport");

  await preparePage(page, "light");
  await page.goto("/al-folio/blog/2023/sidebar-table-of-contents/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const tocSidebar = page.locator("#toc-sidebar");
  const tocLinks = tocSidebar.locator(".toc-link");
  await expect.poll(async () => tocLinks.count()).toBeGreaterThan(0);
  await expect(tocSidebar.getByText("Customizing")).toHaveCount(1);

  const firstLink = tocLinks.first();
  await firstLink.hover();
  const tocDecor = await firstLink.evaluate((el) => {
    const linkStyle = window.getComputedStyle(el);
    const listBorders = Array.from(document.querySelectorAll("#toc-sidebar .toc-list")).map((list) => window.getComputedStyle(list).borderLeftWidth);
    return {
      linkBorderLeftWidth: linkStyle.borderLeftWidth,
      listBorders,
    };
  });
  expect(tocDecor.linkBorderLeftWidth).toBe("0px");
  expect(tocDecor.listBorders.every((value) => value === "0px")).toBeTruthy();

  await page.getByRole("heading", { name: "Customizing Your Table of Contents" }).scrollIntoViewIfNeeded();
  await expect.poll(async () => tocSidebar.locator(".toc-link.is-active-link").count()).toBeGreaterThan(0);

  const activeDecor = await tocSidebar
    .locator(".toc-link.is-active-link")
    .first()
    .evaluate((el) => {
      const activeStyle = window.getComputedStyle(el);
      const activeMarkerStyle = window.getComputedStyle(el, "::before");
      return {
        activeColor: activeStyle.color,
        markerColor: activeMarkerStyle.backgroundColor,
      };
    });
  expect(activeDecor.markerColor).toBe(activeDecor.activeColor);
});

test("tailwind table engine provides search, pagination, and sorting in pretty tables", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/blog/2023/tables/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const interactiveTable = page.locator('table[data-search="true"]');
  await expect(interactiveTable).toBeVisible();
  await expect(interactiveTable).toHaveClass(/af-table-enhanced/);

  const searchInput = page.locator(".af-table-search").first();
  await expect(searchInput).toBeVisible();
  await searchInput.fill("Item 19");
  await expect(interactiveTable.locator("tbody tr")).toHaveCount(1);

  await searchInput.fill("");
  const sortableHeader = interactiveTable.locator('thead th[data-field="id"]');
  await sortableHeader.click();
  await sortableHeader.click();
  await expect(interactiveTable.locator("tbody tr").first().locator("td").nth(1)).toHaveText("20");
});

test("lightbox galleries open in-page modal instead of navigating away", async ({ page }) => {
  await preparePage(page, "light");
  await page.goto("/al-folio/blog/2024/photo-gallery/", { waitUntil: "networkidle" });
  await stabilizeVisuals(page);

  const firstLightboxLink = page.locator("a[data-lightbox]").first();
  const firstHref = await firstLightboxLink.getAttribute("href");
  await firstLightboxLink.click();

  const overlay = page.locator(".al-lightbox-overlay");
  await expect(overlay).toHaveClass(/is-open/);
  await expect(page.locator(".al-lightbox-image")).toHaveAttribute("src", firstHref);

  const firstImageSrc = await page.locator(".al-lightbox-image").getAttribute("src");
  await page.locator(".al-lightbox-next").click();
  await expect(page.locator(".al-lightbox-image")).not.toHaveAttribute("src", firstImageSrc);

  await page.keyboard.press("Escape");
  await expect(overlay).not.toHaveClass(/is-open/);
});

test("core pages no longer emit jQuery-style runtime errors", async ({ page }) => {
  const failures = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      failures.push(message.text());
    }
  });

  await preparePage(page, "light");
  const pages = ["/al-folio/", "/al-folio/projects/", "/al-folio/blog/2024/photo-gallery/", "/al-folio/blog/2023/tables/"];

  for (const target of pages) {
    await page.goto(target, { waitUntil: "networkidle" });
    await stabilizeVisuals(page);
  }

  const jqueryFailures = failures.filter((message) => /\$\s*is not defined|lightbox/i.test(message));
  expect(jqueryFailures).toEqual([]);
});

test("CV sections collapse independently while the paper preview retains their entries", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });

  const sections = page.locator("#cv-sections > .cv-section");
  const disclosures = page.locator("#cv-sections > .cv-section > details.cv-details");
  const sectionCount = await sections.count();
  expect(sectionCount).toBeGreaterThan(8);
  await expect(disclosures).toHaveCount(sectionCount);

  const education = page.locator('#cv-sections [data-cv-section="education"]');
  await expect(education.locator(".cv-date")).toHaveText(["Dec 2022 — Dec 2026", "Aug 2021 — May 2025"]);
  const details = education.locator("details.cv-details");
  await expect(details).toHaveAttribute("open", "");
  await details.locator("summary").click();
  await expect(details).not.toHaveAttribute("open", "");
  await expect(education.locator(".cv-entry").first()).toBeHidden();

  // A disclosure only changes the reading view: printing must retain its records.
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  await expect(page.locator("#cv-paged-preview")).toContainText("Dec 2026");
  await expect(page.locator("#cv-paged-preview")).toContainText("Data Science");
  await page.locator("#cv-preview").click();
  await expect(details).not.toHaveAttribute("open", "");
});

test("CV Linear Algebra assistant lists Beamer course decks, topics and feedback in paper and print", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const expected = [
    "Slides: authored full-course LaTeX Beamer decks on systems of linear equations.",
    "Topics: vector spaces, linear transformations, eigenvalues, and complex numbers.",
    "Teaching: presented the slides, incorporated feedback, and revised materials.",
  ];
  const assistant = page
    .locator('#cv-document [data-cv-section="professional-experience"] [data-cv-record]')
    .filter({ hasText: "Linear Algebra Course" });
  await expect(assistant).toHaveCount(1);
  await expect(assistant.locator(".cv-highlights li")).toHaveText(expected);
  await expect(assistant).not.toContainText("translated existing LaTeX slides");

  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  const paperAssistant = page.locator("#cv-paged-preview [data-cv-record]").filter({ hasText: "Linear Algebra Course" });
  await expect(paperAssistant).toHaveCount(1);
  await expect(paperAssistant.locator(".cv-highlights li")).toHaveText(expected);

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("#cv-document")).toBeHidden();
  await expect(
    page.locator("#cv-paged-preview [data-cv-record]").filter({ hasText: "Linear Algebra Course" }).locator(".cv-highlights li")
  ).toHaveText(expected);
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
});

test("CV start and graduation dates can be independently edited, printed, remembered and reset", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-graduation-editor > summary").click();

  const dataScienceStart = page.locator("#cv-graduation-start-data-science");
  const actuarialStart = page.locator("#cv-graduation-start-actuarial-science");
  const dataScienceEnd = page.locator("#cv-graduation-data-science");
  const actuarialEnd = page.locator("#cv-graduation-actuarial-science");
  await expect(dataScienceStart).toHaveValue("Dec 2022");
  await expect(actuarialStart).toHaveValue("Aug 2021");
  await expect(dataScienceEnd).toHaveValue("Dec 2026");
  await expect(actuarialEnd).toHaveValue("May 2025");
  await expect(page.locator(".cv-graduation-degree")).toHaveCount(2);

  // Both dates are arbitrary literal text rather than normalized date widgets.
  await dataScienceStart.fill("Sep 2022");
  await actuarialStart.fill("Feb 2021");
  await dataScienceEnd.fill("Jun 2027 (expected)");
  await actuarialEnd.fill("December 2027 — coursework complete");
  const education = page.locator('#cv-document [data-cv-section="education"]');
  await expect(education.locator(".cv-date")).toHaveText(["Sep 2022 — Jun 2027 (expected)", "Feb 2021 — December 2027 — coursework complete"]);
  // Changes are presentation-only: original data-cv-date is retained for sorting.
  await expect(education.locator("[data-cv-graduation-key]").first()).toHaveAttribute("data-cv-date", "Dec 2022 — Dec 2026");

  await page.locator("#cv-preview").click();
  const paper = page.locator("#cv-paged-preview");
  await expect(paper).toContainText("Sep 2022 — Jun 2027 (expected)");
  await expect(paper).toContainText("Feb 2021 — December 2027 — coursework complete");

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("#cv-document")).toBeHidden();
  await expect(paper).toContainText("Sep 2022 — Jun 2027 (expected)");
  await expect(paper).toContainText("Feb 2021 — December 2027 — coursework complete");
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));

  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-graduation-editor > summary").click();
  await expect(dataScienceStart).toHaveValue("Sep 2022");
  await expect(actuarialStart).toHaveValue("Feb 2021");
  await expect(dataScienceEnd).toHaveValue("Jun 2027 (expected)");
  await expect(actuarialEnd).toHaveValue("December 2027 — coursework complete");
  await expect(education).toContainText("Sep 2022 — Jun 2027 (expected)");
  await expect(education).toContainText("Feb 2021 — December 2027 — coursework complete");
  const savedStarts = await page.evaluate(() => JSON.parse(localStorage.getItem("cv-graduation-start-text-v1")));
  expect(savedStarts).toEqual({ "data-science": "Sep 2022", "actuarial-science": "Feb 2021" });

  // Chronological mode must clone the same live degree text.
  await page.locator("#cv-order").selectOption("newest");
  await expect(page.locator("#cv-timeline")).toContainText("Sep 2022 — Jun 2027 (expected)");
  await expect(page.locator("#cv-timeline")).toContainText("Feb 2021 — December 2027 — coursework complete");

  // Both start and end inputs are literal text, never interpreted as markup.
  await actuarialStart.fill("<img src=x onerror=alert(1)>");
  await actuarialEnd.fill("<svg onload=alert(1)>");
  await expect(education).toContainText("<img src=x onerror=alert(1)>");
  await expect(education).toContainText("<svg onload=alert(1)>");
  await expect(education.locator(".cv-date img, .cv-date svg")).toHaveCount(0);

  // Clearing either side must not leave an orphan separator.
  await actuarialStart.fill("");
  await actuarialEnd.fill("Dec 2028");
  await expect(education.locator(".cv-date").nth(1)).toHaveText("Dec 2028");
  await actuarialStart.fill("Feb 2021");
  await actuarialEnd.fill("");
  await expect(education.locator(".cv-date").nth(1)).toHaveText("Feb 2021");

  await page.locator("#cv-reset").click();
  await expect(dataScienceStart).toHaveValue("Dec 2022");
  await expect(actuarialStart).toHaveValue("Aug 2021");
  await expect(dataScienceEnd).toHaveValue("Dec 2026");
  await expect(actuarialEnd).toHaveValue("May 2025");
  await expect(education.locator(".cv-date")).toHaveText(["Dec 2022 — Dec 2026", "Aug 2021 — May 2025"]);
  expect(await page.evaluate(() => localStorage.getItem("cv-graduation-text-v1"))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("cv-graduation-start-text-v1"))).toBeNull();
});

test("CV migrates the old default graduation text and preserves other saved dates", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.evaluate(() =>
    localStorage.setItem(
      "cv-graduation-text-v1",
      JSON.stringify({
        "data-science": "Jun 2027 (expected)",
        "actuarial-science": "Dec 2026 (expected)",
      })
    )
  );
  await page.reload({ waitUntil: "networkidle" });
  const education = page.locator('#cv-document [data-cv-section="education"]');
  await expect(education.locator(".cv-date")).toHaveText(["Dec 2022 — Jun 2027 (expected)", "Aug 2021 — May 2025"]);
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-graduation-editor > summary").click();
  await expect(page.locator("#cv-graduation-start-data-science")).toHaveValue("Dec 2022");
  await expect(page.locator("#cv-graduation-data-science")).toHaveValue("Jun 2027 (expected)");
  await page.locator("#cv-graduation-start-data-science").fill("Jan 2024");
  await expect(education.locator(".cv-date").first()).toHaveText("Jan 2024 — Jun 2027 (expected)");
  const storedEnd = await page.evaluate(() => JSON.parse(localStorage.getItem("cv-graduation-text-v1")));
  expect(storedEnd["data-science"]).toBe("Jun 2027 (expected)");
});

test("CV preserves legacy saved manuscript-section order after renaming", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const manuscripts = page.locator('#cv-sections [data-cv-section="manuscripts"] [data-cv-record]');
  const manuscriptCount = await manuscripts.count();
  const original = await page.locator("#cv-sections > .cv-section").evaluateAll((nodes) => nodes.map((element) => element.dataset.cvSection));
  expect(original).toContain("manuscripts");
  const reversed = [...original].reverse();
  const legacy = reversed.map((id) => (id === "manuscripts" ? "submitted-manuscripts" : id));
  legacy.splice(legacy.indexOf("technical-skills") + 1, 0, "languages");
  await page.evaluate((ids) => localStorage.setItem("cv-section-order-v3", JSON.stringify(ids)), legacy);
  await page.reload({ waitUntil: "networkidle" });
  const restored = await page.locator("#cv-sections > .cv-section").evaluateAll((nodes) => nodes.map((element) => element.dataset.cvSection));
  expect(restored).toEqual(reversed);
  expect(restored).not.toContain("submitted-manuscripts");
  await expect(manuscripts).toHaveCount(manuscriptCount);
});

test("CV section order can be changed, survives reload, and resets to source order", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const sections = page.locator("#cv-sections > .cv-section");
  const originalIds = await sections.evaluateAll((nodes) => nodes.map((node) => node.dataset.cvSection));
  expect(originalIds.length).toBeGreaterThan(8);

  await page.locator("#cv-panel-toggle").click();
  await page.locator(".cv-section-picker > summary").click();
  const second = originalIds[1];
  await page.locator(`[data-cv-order-item="${second}"] [data-cv-move="up"]`).click();
  await expect(sections.first()).toHaveAttribute("data-cv-section", second);
  await expect(page.locator("#cv-section-order-list > .cv-section-order-item").first()).toHaveAttribute("data-cv-order-item", second);

  await page.reload({ waitUntil: "networkidle" });
  await expect(sections.first()).toHaveAttribute("data-cv-section", second);
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-reset").click();
  await expect(sections.first()).toHaveAttribute("data-cv-section", originalIds[0]);
  expect(await page.evaluate(() => localStorage.getItem("cv-section-order-v3"))).toBeNull();
});

test("CV defaults to Europass Minimal with right-hand settings and the requested research order", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const cv = page.locator("#cv-page");
  await expect(cv).toHaveAttribute("data-cv-template", "europass-minimal");
  await expect(page.locator("#cv-template")).toHaveValue("europass-minimal");

  const sections = await page.locator("#cv-sections > [data-cv-section]").evaluateAll((nodes) => nodes.map((node) => node.dataset.cvSection));
  const professional = sections.indexOf("professional-experience");
  expect(professional).toBeGreaterThan(0);
  expect(sections.slice(professional + 1, professional + 4)).toEqual(["manuscripts", "completed-research", "working-drafts-notes"]);
  expect(sections).not.toContain("submitted-manuscripts");
  expect(sections).not.toContain("research");
  expect(sections).not.toContain("research-drafts");
  expect(sections).not.toContain("volunteering");

  const submitted = page.locator('#cv-sections [data-cv-section="manuscripts"]');
  const completed = page.locator('#cv-sections [data-cv-section="completed-research"]');
  const working = page.locator('#cv-sections [data-cv-section="working-drafts-notes"]');
  const manuscriptOrder = await submitted.locator("[data-cv-record] .cv-entry-name").allTextContents();
  expect(manuscriptOrder[0]).toContain("Stepping–Stone diversion neighborhoods");
  expect(manuscriptOrder[1]).toContain("Unit-Region Factorization");
  await expect(completed.locator("[data-cv-record]")).toHaveCount(6);
  await expect(working.locator("[data-cv-record]")).toHaveCount(7);
  await expect(completed).toContainText("Student Engagement and Adaptation");
  await expect(completed).toContainText("Stepping-Stone Volume Validation");
  await expect(completed).toContainText("Estimation of Latent Risk");
  await expect(working).toContainText("Smoothness-Integrated Trend Distances");
  await expect(working).toContainText("Handwritten Notes on Penalized Trend Estimation");
  await expect(working).toContainText("Mathematical Notes on Random Variables");
  await expect(completed).not.toContainText("Smoothness-Integrated Trend Distances");
  await expect(working).not.toContainText("Student Engagement and Adaptation");
  await expect(page.locator('[data-cv-order-item="volunteering"]')).toHaveCount(0);
  await expect(page.locator('[data-cv-order-item="completed-research"]')).toHaveCount(1);
  await expect(page.locator('[data-cv-order-item="working-drafts-notes"]')).toHaveCount(1);

  const geometry = await page.evaluate(() => {
    const header = document.querySelector("#cv-document .cv-intro").getBoundingClientRect();
    const toggle = document.querySelector("#cv-panel-toggle").getBoundingClientRect();
    return {
      insideRightEdge: toggle.right <= header.right + 2 && toggle.right >= header.right - 7,
      clearsNameStart: toggle.left > header.left + header.width / 2,
    };
  });
  expect(geometry.insideRightEdge).toBeTruthy();
  expect(geometry.clearsNameStart).toBeTruthy();

  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-template").selectOption("harvard");
  await page.locator("#cv-reset").click();
  await expect(cv).toHaveAttribute("data-cv-template", "europass-minimal");
  await page.locator("#cv-preview").click();
  await expect(page.locator("#cv-paged-preview")).toContainText("Stepping-Stone Volume Validation");
  await expect(page.locator("#cv-paged-preview")).toContainText("Smoothness-Integrated Trend Distances");
});

test("CV Short CV mode keeps work descriptions and selectively restores other descriptions", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();

  const work = page.locator('#cv-document [data-cv-section="professional-experience"] [data-cv-record]').first();
  const manuscript = page.locator('#cv-document [data-cv-section="manuscripts"] [data-cv-record]').first();
  await expect(page.locator("#cv-short-cv")).not.toBeChecked();
  await expect(work.locator(".cv-highlights")).toBeVisible();
  await expect(manuscript.locator(".cv-highlights")).toBeVisible();

  await page.locator("#cv-short-cv").check();
  await expect(work.locator(".cv-highlights")).toBeVisible();
  await expect(manuscript.locator(".cv-highlights")).toBeHidden();

  await page.locator("#cv-description-picker > summary").click();
  const manuscriptOption = page
    .locator("#cv-description-options [data-cv-description-option]")
    .filter({ hasText: "Geometry and Volume of Stepping-Stone" });
  await manuscriptOption.locator("input").check();
  await expect(manuscript.locator(".cv-highlights")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("cv-short-descriptions-v1"))).toBe("true");

  await page.locator("#cv-preview").click();
  const paperManuscript = page.locator('#cv-paged-preview [data-cv-section="manuscripts"] [data-cv-record]').first();
  await expect(paperManuscript.locator(".cv-highlights")).toBeVisible();

  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator("#cv-short-cv")).toBeChecked();
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-reset").click();
  await expect(page.locator("#cv-short-cv")).not.toBeChecked();
  await expect(page.locator('#cv-document [data-cv-section="manuscripts"] [data-cv-record]').first().locator(".cv-highlights")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("cv-short-descriptions-v1"))).toBeNull();
});

test("CV sections animate on interaction but honor reduced-motion and keyboard input", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const details = page.locator('#cv-sections [data-cv-section="manuscripts"] > details');
  const summary = details.locator("summary");
  await expect(details).toHaveAttribute("open", "");
  const activeAnimations = await summary.evaluate((element) => {
    element.click();
    return element.closest("details").getAnimations().length;
  });
  expect(activeAnimations).toBeGreaterThan(0);
  await expect(details).not.toHaveAttribute("open", "");
  await expect(details).not.toHaveAttribute("data-cv-interaction", "closing");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(details).toHaveAttribute("open", "");
  const animationsWithReducedMotion = await details.evaluate((element) => element.getAnimations().length);
  expect(animationsWithReducedMotion).toBe(0);
});

test("CV Wiley JFM submission and Papers page expose both PDFs and their first-page previews", async ({ page }) => {
  const manuscriptPdf = "when-does-posterior-integration-change-option-values.pdf";
  const supplementPdf = "when-does-posterior-integration-change-option-values-supplement.pdf";
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const records = page.locator('#cv-sections [data-cv-section="manuscripts"] [data-cv-record]');
  for (const pdf of [manuscriptPdf, supplementPdf]) {
    const record = records.filter({ has: page.locator(`.cv-links a[href$="${pdf}"]`) });
    await expect(record).toHaveCount(1);
    await expect(record).toContainText("Wiley · The Journal of Futures Markets · Submitted");
    await expect(record.locator(".cv-org-logo")).toHaveAttribute("src", /wiley\.com/);
  }

  await page.goto("/al-folio/papers/", { waitUntil: "networkidle" });
  const url = "/al-folio/papers/posterior-integration-volatility-wti-asian-options.html";
  await expect(page.locator('#submitted-manuscripts a[href="' + url + '"]')).not.toHaveCount(0);
  await expect(page.locator('#working-drafts a[href="' + url + '"]')).toHaveCount(0);
  await expect(page.locator("#submitted-manuscripts .portfolio-card-image img").filter({ visible: true }).last()).toHaveAttribute("loading", "lazy");

  await page.goto(url, { waitUntil: "networkidle" });
  const detail = page.locator(".portfolio-detail");
  await expect(detail.locator("h1")).toContainText("When Does Posterior Integration Change Option Values?");
  await expect(detail.locator(".portfolio-detail-preview")).toHaveAttribute("src", /jfm-posterior-integration-first-page\.webp/);
  await expect(detail.locator('a.portfolio-button[href$="when-does-posterior-integration-change-option-values.pdf"]')).toBeVisible();
  await expect(detail.locator('a.portfolio-button[href$="when-does-posterior-integration-change-option-values-supplement.pdf"]')).toBeVisible();
  const supplement = detail.locator("#supplementary-material .portfolio-supplement-first-page img");
  await expect(supplement).toBeVisible();
  await expect(supplement).toHaveAttribute("src", /jfm-posterior-integration-supplement-first-page\.webp/);
  // The supplement is lazy-loaded and may be below the mobile viewport.
  // Scroll to trigger its request, then wait for both images to decode.
  await supplement.scrollIntoViewIfNeeded();
  await expect
    .poll(async () =>
      detail
        .locator(".portfolio-detail-preview, .portfolio-supplement-first-page img")
        .evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth > 0))
    )
    .toBeTruthy();
});

test("CV author locations, Wiley submission month and quantum paper links remain readable", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const submitted = page.locator('#cv-sections [data-cv-section="manuscripts"]');
  const springer = submitted.locator("[data-cv-record]").filter({
    has: page.locator('.cv-links a[href$="espino_2026_activation-patching-effects-add-up.pdf"]'),
  });
  const wiley = submitted.locator("[data-cv-record]").filter({
    has: page.locator('.cv-links a[href$="when-does-posterior-integration-change-option-values.pdf"]'),
  });
  await expect(springer.locator(".cv-location")).toHaveText("Puebla, Mexico");
  await expect(springer.locator(".cv-date")).toHaveText("Oct 2026");
  await expect(wiley.locator(".cv-date")).toHaveText("Nov 2026");
  await expect(wiley.locator(".cv-location")).toHaveText("Puebla, Mexico");

  const talk = page.locator('#cv-sections [data-cv-section="academic-experience"] [data-cv-record]').filter({
    hasText: "Asymptotic Characteristics of Proximity Graphs",
  });
  await expect(talk.locator(".cv-location")).toHaveText("Tlaxcala, Mexico");
  await expect(talk.locator(".cv-date")).toHaveText("Oct 2026");

  const directory = "https://www.udlap.mx/vidaestudiantil/organizaciones-estudiantiles/#:~:text=heriberto.espinomo%40udlap.mx";
  const quantum = page.locator('#cv-sections [data-cv-section="leadership"] [data-cv-record]').filter({
    hasText: "Quantum Computing Curriculum and Instruction",
  });
  await expect(quantum.locator(".cv-organization a")).toHaveAttribute("href", directory);
  await expect(quantum.locator(".cv-links a")).toHaveAttribute("href", directory);
  await expect(quantum.locator(".cv-links")).toBeVisible();

  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  const paper = page.locator(".cv-preview-paper-body [data-cv-record]").filter({
    hasText: "Quantum Computing Curriculum and Instruction",
  });
  await expect(paper).toHaveCount(1);
  await expect(paper.locator(".cv-organization a")).toHaveAttribute("href", directory);
  await expect(paper.locator(".cv-links.cv-paper-redundant-links")).toBeHidden();
  const printGeometry = await paper.evaluate((entry) => {
    const link = entry.querySelector(".cv-organization a");
    const rect = link.getBoundingClientRect();
    const parent = entry.closest(".cv-preview-paper-body").getBoundingClientRect();
    return {
      underlined: getComputedStyle(link).textDecorationLine.includes("underline"),
      fitsPaper: rect.right <= parent.right + 2 && rect.left >= parent.left - 2,
      visibleText: link.textContent.trim(),
    };
  });
  expect(printGeometry.underlined).toBe(false);
  expect(printGeometry.fitsPaper).toBe(true);
  expect(printGeometry.visibleText).toContain("Preety Good Quantum OE");

  // The same paginated source is used for actual browser printing.
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-printing", "true");
  await expect(paper.locator(".cv-links.cv-paper-redundant-links")).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
});

test("CV Harvard paper preview preserves the organization/role and city/date corners", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await expect(page.locator("#cv-print")).toBeHidden();
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-template").selectOption("harvard");
  await page.locator("#cv-preview").click();
  await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-preview", "paper");
  await expect(page.locator(".cv-preview-page").first()).toBeVisible();

  const measurement = await page
    .locator(".cv-preview-paper-body .cv-entry-heading")
    .first()
    .evaluate((heading) => {
      const entry = heading.closest("[data-cv-record]");
      const organization = heading.querySelector(".cv-organization")?.getBoundingClientRect();
      const role = heading.querySelector("h3")?.getBoundingClientRect();
      const location = heading.querySelector(".cv-location")?.getBoundingClientRect();
      const date = heading.querySelector(".cv-date")?.getBoundingClientRect();
      const sheet = heading.closest(".cv-preview-sheet");
      return {
        display: getComputedStyle(heading).display,
        paperWidth: sheet.getBoundingClientRect().width,
        leftOrder: organization && role ? organization.y <= role.y : null,
        rightOrder: location && date ? location.y <= date.y : null,
        rightOfTitle: location && role ? location.x > role.x : null,
        entryFits: entry.scrollWidth <= entry.clientWidth + 3,
      };
    });
  expect(measurement.display).toBe("grid");
  expect(measurement.paperWidth).toBeGreaterThan(700);
  expect(measurement.leftOrder).toBeTruthy();
  expect(measurement.rightOrder).toBeTruthy();
  expect(measurement.rightOfTitle).toBeTruthy();
  expect(measurement.entryFits).toBeTruthy();
});

test("CV order presets are explicit and independent of templates, with unified Skills", async ({ page }) => {
  await page.route("https://fonts.googleapis.com/css2?**", (route) => route.fulfill({ contentType: "text/css", body: "" }));
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  const template = page.locator("#cv-template");
  const originalButton = page.locator('[data-cv-order-preset="original"]');
  const europeanButton = page.locator('[data-cv-order-preset="europass"]');
  const sectionTitles = () => page.locator("#cv-sections > [data-cv-section]").evaluateAll((nodes) => nodes.map((node) => node.dataset.cvTitle));
  const original = await sectionTitles();
  expect(original.slice(0, 5)).toEqual(["Education", "Professional Experience", "Manuscripts", "Completed Research", "Working Drafts & Notes"]);
  await template.selectOption("europass-minimal");
  expect(await sectionTitles()).toEqual(original);
  await template.selectOption("europass");
  expect(await sectionTitles()).toEqual(original);
  await expect(originalButton).toHaveAttribute("aria-pressed", "true");
  await europeanButton.click();
  await expect(europeanButton).toHaveAttribute("aria-pressed", "true");

  const sections = await sectionTitles();
  expect(sections.indexOf("Professional Experience")).toBeLessThan(sections.indexOf("Education"));
  expect(sections.indexOf("Education")).toBeLessThan(sections.indexOf("Technical Skills"));
  expect(sections.indexOf("Technical Skills")).toBeLessThan(sections.indexOf("Manuscripts"));
  expect(sections).not.toContain("Languages");
  await template.selectOption("minimal");
  expect(await sectionTitles()).toEqual(sections);
  await template.selectOption("europass");
  await originalButton.click();
  expect(await sectionTitles()).toEqual(original);
  await expect(originalButton).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#cv-sections .cv-language-skills")).toBeVisible();
  await expect(page.locator("#cv-sections .cv-language-skills dd")).toHaveText("Spanish (Native), English (C1), German (A1), French (A1)");

  const entryLayout = await page
    .locator("#cv-sections .cv-entry")
    .first()
    .evaluate((entry) => {
      const heading = entry.querySelector(".cv-entry-heading");
      const meta = entry.querySelector(".cv-meta")?.getBoundingClientRect();
      const title = entry.querySelector("h3")?.getBoundingClientRect();
      return {
        display: getComputedStyle(entry).display,
        heading: getComputedStyle(heading).display,
        dateLeft: meta && title ? meta.x < title.x : null,
      };
    });
  expect(entryLayout.display).toBe("grid");
  expect(entryLayout.heading).toBe("contents");
  expect(entryLayout.dateLeft).toBeTruthy();

  await page.locator("#cv-preview").click();
  await expect(page.locator(".cv-preview-paper-body .cv-language-skills").first()).toBeVisible();
  const previewLayout = await page
    .locator(".cv-preview-paper-body .cv-entry")
    .first()
    .evaluate((entry) => ({
      display: getComputedStyle(entry).display,
      dateLeft: entry.querySelector(".cv-meta").getBoundingClientRect().x < entry.querySelector("h3").getBoundingClientRect().x,
    }));
  expect(previewLayout.display).toBe("grid");
  expect(previewLayout.dateLeft).toBeTruthy();
});

test("CV name-first header and Display print action retain searchable text and rasterize only graphics", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await expect(page.locator("#cv-document .cv-eyebrow")).toHaveCount(0);
  const name = page.locator("#cv-document .cv-intro h1.post-title");
  await expect(name).toBeVisible();
  const typography = await name.evaluate((element) => {
    const style = getComputedStyle(element);
    return { size: parseFloat(style.fontSize), weight: Number(style.fontWeight) };
  });
  expect(typography.size).toBeGreaterThanOrEqual(36);
  expect(typography.weight).toBeGreaterThanOrEqual(800);

  // No second floating button: the print control lives inside Display.
  await expect(page.locator("#cv-print")).toBeHidden();
  await page.locator("#cv-panel-toggle").click();
  const printButton = page.locator("#cv-settings-panel #cv-print");
  await expect(printButton).toBeVisible();
  const panel = page.locator("#cv-settings-panel");
  const initialPosition = await printButton.evaluate((button) => {
    const parent = button.closest("#cv-settings-panel");
    return button.getBoundingClientRect().top - parent.getBoundingClientRect().top;
  });
  expect(initialPosition).toBeGreaterThanOrEqual(0);
  expect(initialPosition).toBeLessThan(175);
  await panel.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  const stickyPosition = await printButton.evaluate((button) => {
    const outer = button.closest("#cv-settings-panel").getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    return { top: rect.top - outer.top, bottom: rect.bottom - outer.top, height: outer.height };
  });
  expect(stickyPosition.top).toBeGreaterThanOrEqual(0);
  expect(stickyPosition.bottom).toBeLessThan(stickyPosition.height);
  await panel.evaluate((element) => {
    element.scrollTop = 0;
  });

  // The test stubs the native browser print dialog, without suppressing
  // synchronous graphic rasterization on the real button click.
  await page.evaluate(() => {
    window.__cvPrintInvocations = 0;
    window.print = () => {
      window.__cvPrintInvocations += 1;
    };
  });
  const svg = page.locator('#cv-document img.cv-org-logo[src*="proximitygraphs.svg"]').first();
  await expect(svg).toHaveCount(1);
  await svg.evaluate((image) => image.decode());
  const initialSrc = await svg.getAttribute("src");

  await printButton.click();
  const called = await page.evaluate(() => window.__cvPrintInvocations);
  expect(called).toBe(1);
  // Printing must use the fully populated pages, not the full-width source.
  // Source text and source logos remain untouched for editing after print.
  await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-printing", "true");
  await expect(page.locator("#cv-paged-preview .cv-preview-page")).not.toHaveCount(0);
  await expect(svg).toHaveAttribute("src", initialSrc);
  const printBitmap = page.locator("#cv-paged-preview canvas.cv-org-logo").first();
  if (await printBitmap.count()) {
    const pixels = await printBitmap.evaluate((canvas) => [canvas.width, canvas.height]);
    expect(Math.min(...pixels)).toBeGreaterThan(0);
    expect(Math.max(...pixels)).toBeLessThanOrEqual(960);
  }

  // The normal wide view and original source artwork return after printing.
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(svg).toHaveAttribute("src", initialSrc);
  await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-printing", "false");
  await expect(page.locator("#cv-paged-preview .cv-preview-page")).toHaveCount(0);
  await expect(name).toBeVisible();
});

test("CV embeds descriptions for every course in both reading and A4 paper preview", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const credentials = page.locator('#cv-document [data-cv-section="credentials"]');
  await expect(credentials).toContainText("Narrative Economics");
  await expect(credentials).toContainText("Economic narratives: examined their diffusion");
  await expect(credentials).toContainText("Git workflows: used branches");
  await expect(credentials.locator(".cv-highlights li")).toHaveCount(23);

  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  await expect(page.locator("#cv-paged-preview")).toContainText("Economic narratives: examined their diffusion");
  await expect(page.locator("#cv-paged-preview")).toContainText("Git workflows: used branches");
  await expect(page.locator("#cv-paged-preview .cv-eyebrow")).toHaveCount(0);
});

test("CV skill bullets occupy exactly one complete line in print and paper preview", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();

  // Screen preview stays at the device viewport. Browser print is evaluated
  // at physical sheet width (96 CSS px/in), not at an iPhone screen width.
  const screenViewport = page.viewportSize();
  for (const [template, paper] of [
    ["personal", "a4"],
    ["harvard", "letter"],
    ["europass", "a4"],
  ]) {
    await page.locator("#cv-template").selectOption(template);
    await page.locator("#cv-paper").selectOption(paper);
    await page.locator("#cv-preview").click();
    await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-preview", "paper");

    const preview = await page.locator(".cv-preview-paper-body .cv-highlights li").evaluateAll((nodes) => {
      const visible = nodes.filter((node) => node.getClientRects().length > 0);
      return {
        total: visible.length,
        bad: visible
          .filter((node) => getComputedStyle(node).whiteSpace !== "nowrap" || node.scrollWidth > node.clientWidth + 1)
          .map((node) => node.textContent.trim())
          .slice(0, 10),
      };
    });
    expect(preview.total).toBeGreaterThan(0);
    expect(preview.bad, `${template}/${paper} paper preview overflows`).toEqual([]);
    await page.locator("#cv-preview").click();

    // Chromium's emulateMedia('print') does NOT resize the page as the real
    // print/PDF compositor does. Simulate A4/Letter width for an honest
    // print-geometry check, also when this test runs on the mobile project.
    await page.setViewportSize({ width: paper === "a4" ? 718 : 740, height: 1123 });
    // Enter print media first: Chromium's media emulation may fire
    // afterprint, clearing preview pages prepared before the switch.
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
    await expect(page.locator("#cv-document")).toBeHidden();
    await expect(page.locator("#cv-paged-preview")).toBeVisible();
    await expect(page.locator("#cv-paged-preview .cv-preview-page").first()).toBeVisible();
    const printed = await page.locator("#cv-paged-preview .cv-highlights li").evaluateAll((nodes) => {
      const visible = nodes.filter((node) => node.getClientRects().length > 0);
      return {
        total: visible.length,
        bad: visible
          .filter((node) => getComputedStyle(node).whiteSpace !== "nowrap" || node.scrollWidth > node.clientWidth + 1)
          .map((node) => node.textContent.trim())
          .slice(0, 10),
      };
    });
    expect(printed.total).toBeGreaterThan(0);
    expect(printed.bad, `${template}/${paper} browser print overflows`).toEqual([]);
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await page.setViewportSize(screenViewport);
  }
});

test("CV emphasizes full unique labels, never repetitive software tokens", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const source = page.locator("#cv-document");
  const labels = await source.locator(".cv-highlights .cv-keyword").allTextContents();
  expect(labels).toContain("Stochastic geometry:");
  expect(labels).not.toContain("Stochastic:");
  expect(labels.filter((label) => label === "PyTorch:")).toHaveLength(1);
  expect(new Set(labels.map((label) => label.toLowerCase())).size).toBe(labels.length);
  await expect(source.locator(".cv-skills .cv-keyword")).toHaveCount(0);
  await expect(source.getByText("First Author · Published Technical Article", { exact: false })).toHaveCount(1);
  await expect(source.getByText("Technical writing: coauthored an AbaQuant article", { exact: false })).toHaveCount(0);

  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  const preview = page.locator("#cv-paged-preview");
  await expect(preview.locator(".cv-keyword", { hasText: "Stochastic geometry:" }).first()).toBeAttached();
  await expect(preview.locator(".cv-keyword", { hasText: "PyTorch:" })).toHaveCount(1);
});

test("CV native Print uses continuous A4 and Letter content with browser pagination", async ({ page }, testInfo) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  for (const [paper, template] of [
    ["a4", "personal"],
    ["letter", "harvard"],
  ]) {
    await page.locator("#cv-paper").selectOption(paper);
    await page.locator("#cv-template").selectOption(template);
    // Print while still in the full-width reading mode. No preview toggle.
    await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-preview", "reading");
    // Enter print media first: Chromium's media emulation may fire
    // afterprint, clearing preview pages prepared before the switch.
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
    const geometry = await page.locator("#cv-page").evaluate((root) => {
      const source = root.querySelector("#cv-document");
      const pages = [...root.querySelectorAll("#cv-paged-preview .cv-preview-page")];
      const preview = root.querySelector("#cv-paged-preview");
      return {
        printing: root.dataset.cvPrinting,
        sourceDisplay: getComputedStyle(source).display,
        previewDisplay: getComputedStyle(preview).display,
        pages: pages.length,
        nativeBreaks: getComputedStyle(pages[0]).breakAfter === "auto",
        allSections: pages
          .map((el) => el.textContent)
          .join(" ")
          .toLowerCase()
          .includes("programming experience"),
        noPageLabels: pages.every((el) => getComputedStyle(el.querySelector(".cv-preview-page-number")).display === "none"),
        sized: pages.every((el) => el.querySelector(".cv-preview-paper-body") !== null),
      };
    });
    expect(geometry.printing).toBe("true");
    expect(geometry.sourceDisplay).toBe("none");
    expect(geometry.previewDisplay).not.toBe("none");
    expect(geometry.pages).toBe(1);
    expect(geometry.nativeBreaks).toBe(true);
    expect(geometry.noPageLabels).toBe(true);
    expect(geometry.sized).toBe(true);
    expect(geometry.allSections).toBe(true);

    if (testInfo.project.name === "desktop") {
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
      expect(pdf.byteLength).toBeGreaterThan(1000);
    }
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-printing", "false");
    await expect(page.locator("#cv-paged-preview .cv-preview-page")).toHaveCount(0);
  }
});

test("CV A4 PDF never strands a single record on an extra physical page", async ({ page }, testInfo) => {
  if (testInfo.project.name !== "desktop") return;
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-template").selectOption("minimal");
  await page.locator("#cv-paper").selectOption("a4");
  await page.locator("#cv-print-options").evaluate((el) => {
    el.open = true;
  });
  await page.locator("#cv-page-margin").selectOption("latex");
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  const flow = page.locator("#cv-paged-preview .cv-preview-page");
  await expect(flow).toHaveCount(1);
  await expect(flow).toContainText("Unit-Region Factorization");
  await expect(flow).toContainText("When Does Posterior Integration Change Option Values?");
  await expect(flow).toContainText("GitHub: From Zero to Pull Request");
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const physicalPages = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length;
  // The historical A4 PDF needed six sheets, but sheets two and five were
  // nearly empty. The CV now contains substantially more verified research
  // and skills records, so compare pagination against its current content.
  expect(physicalPages).toBeGreaterThanOrEqual(3);
  expect(physicalPages).toBeLessThan(8);
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
});

test("CV paper preview and print start at the top and keep link typography consistent", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-print-options > summary").click();
  await page.locator("#cv-entry-picker > summary").click();
  await page.locator("#cv-entries-none").click();
  await page.locator("#cv-entry-options input[type=checkbox]").first().check();

  // A short selection previously received half its unused vertical height
  // as extra top padding, leaving the owner's name far down the first page.
  for (const [size, paper] of [
    ["small", "a4"],
    ["large", "letter"],
  ]) {
    await page.locator("#cv-text-size").selectOption(size);
    await page.locator("#cv-paper").selectOption(paper);
    await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-single-page", "true");
    await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-preview", "reading");
    const offset = await page.locator("#cv-page").evaluate((root) => root.style.getPropertyValue("--cv-print-top-balance").trim());
    expect(offset).toBe("");

    await page.locator("#cv-preview").click();
    const preview = await page
      .locator(".cv-preview-paper-body")
      .first()
      .evaluate((body) => {
        const name = body.querySelector(".cv-intro h1");
        const intro = body.querySelector(".cv-intro");
        const anchors = [...body.querySelectorAll("a")];
        return {
          name: name.textContent,
          topGap: intro.getBoundingClientRect().top - body.getBoundingClientRect().top,
          paddingTop: parseFloat(getComputedStyle(body).paddingTop) || 0,
          links: anchors.map((a) => {
            const own = getComputedStyle(a);
            const parent = getComputedStyle(a.parentElement);
            return {
              decoration: own.textDecorationLine,
              fontSize: own.fontSize,
              parentSize: parent.fontSize,
              fontFamily: own.fontFamily,
              parentFamily: parent.fontFamily,
              fontWeight: own.fontWeight,
              parentWeight: parent.fontWeight,
            };
          }),
        };
      });
    expect(preview.name).toContain("Heriberto Espino Montelongo");
    expect(Math.abs(preview.topGap)).toBeLessThan(2);
    expect(preview.paddingTop).toBe(0);
    expect(preview.links.length).toBeGreaterThan(1);
    for (const link of preview.links) {
      expect(link.decoration).toBe("none");
      expect(link.fontSize).toBe(link.parentSize);
      expect(link.fontFamily).toBe(link.parentFamily);
      expect(link.fontWeight).toBe(link.parentWeight);
    }

    // Native PDF printing must keep the same name position and link styling.
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
    await expect(page.locator("#cv-document")).toBeHidden();
    const printed = await page
      .locator("#cv-paged-preview .cv-preview-paper-body")
      .first()
      .evaluate((body) => ({
        paddingTop: parseFloat(getComputedStyle(body).paddingTop) || 0,
        links: [...body.querySelectorAll("a")].map((a) => ({
          decoration: getComputedStyle(a).textDecorationLine,
          fontSize: getComputedStyle(a).fontSize,
          parentSize: getComputedStyle(a.parentElement).fontSize,
        })),
      }));
    expect(printed.paddingTop).toBe(0);
    expect(printed.links.length).toBeGreaterThan(1);
    for (const link of printed.links) {
      expect(link.decoration).toBe("none");
      expect(link.fontSize).toBe(link.parentSize);
    }
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await page.locator("#cv-preview").click();
  }

  // Longer CVs must also begin at the upper paper margin.
  await page.locator("#cv-entries-all").click();
  await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-single-page", "false");
  await page.locator("#cv-preview").click();
  const fullTopGap = await page
    .locator(".cv-preview-paper-body")
    .first()
    .evaluate((body) => body.querySelector(".cv-intro").getBoundingClientRect().top - body.getBoundingClientRect().top);
  expect(Math.abs(fullTopGap)).toBeLessThan(2);
});

test("CV NYU and IESE icons, Zenodo DOIs, and no redundant research context rows", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const root = page.locator("#cv-page");
  const document = page.locator("#cv-document");

  // Local owner-provided marks must render at physical paper size and
  // keep readable institution fallbacks if a logo ever fails.
  const organizations = [
    ["New York University", "nyu-torch-owner.webp"],
    ["IESE Business School", "iese-shield-owner.webp"],
    ["Paletas Loreto", "paletas-loreto-owner.webp"],
  ];
  for (const [organization, filename] of organizations) {
    const record = document.locator("[data-cv-record]").filter({ hasText: organization }).first();
    await expect(record).toHaveCount(1);
    const logo = record.locator(".cv-org-logo");
    await expect(logo).toHaveAttribute("src", new RegExp("assets/img/cv-organizations/" + filename));
    await expect.poll(async () => logo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    const fallback = record.locator(".cv-org-icon").first();
    await expect(fallback).toHaveCount(1);
  }
  // Credentials also consume the same two local issuer assets with correct
  // site.baseurl-relative paths, not broken absolute-root URLs.
  await page.goto("/al-folio/credentials/", { waitUntil: "networkidle" });
  for (const [issuer, filename] of organizations.slice(0, 2)) {
    const record = page.locator("[data-credential-entry]").filter({ hasText: issuer }).first();
    await expect(record).toHaveCount(1);
    const image = record.locator("img.credentials-logo");
    await expect(image).toHaveAttribute("src", new RegExp("/al-folio/assets/img/cv-organizations/" + filename));
    await expect.poll(async () => image.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });

  const zenodo = document.locator(".cv-links a:has(.cv-zenodo-mark)");
  await expect(zenodo).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    const label = await zenodo.nth(i).innerText();
    expect(label).toContain("DOI: 10.5281/zenodo.");
  }

  await expect(zenodo.filter({ hasText: "10.5281/zenodo.25036047" })).toHaveAttribute("href", "https://doi.org/10.5281/zenodo.25036047");

  const redundantExplanations = [
    "Independent research software · numerical validation",
    "Latent financial-risk modeling",
    "Research working draft",
    "Mathematical research lecture",
    "Mathematical research tutorial",
    "Handwritten mathematical research notebook",
    "Expository probability and Hilbert-space analysis",
  ];
  const assertCleanCV = async (locator) => {
    await expect(locator.locator(".cv-context")).toHaveCount(0);
    for (const explanation of redundantExplanations) {
      await expect(locator).not.toContainText(explanation);
    }
    await expect(locator).not.toContainText(/not submitted/i);
  };
  await assertCleanCV(document);
  // Removing the extra explanation must not remove the research entry or its links.
  const volume = document.locator("[data-cv-record]").filter({ hasText: "Stepping-Stone Volume Validation" });
  await expect(volume).toContainText("Research Software Developer");
  await expect(volume.locator('a[href="https://github.com/heri-espino/Stepping-Stone-Volume-Constants"]')).toHaveCount(1);

  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  const paper = page.locator("#cv-paged-preview");
  await assertCleanCV(paper);
  await expect(paper.locator(".cv-links a:has(.cv-zenodo-mark)")).toHaveCount(5);

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(root).toHaveAttribute("data-cv-printing", "true");
  await assertCleanCV(paper);
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
});

test("CV print geometry has tight margins and matched compact preview typography", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-print-options").evaluate((el) => {
    el.open = true;
  });
  await page.locator("#cv-page-margin").selectOption("latex");
  await page.locator("#cv-preview").click();
  await expect(page.locator("#cv-page")).toHaveAttribute("data-cv-density", "latex");

  const metric = () =>
    page
      .locator("#cv-paged-preview .cv-preview-page")
      .first()
      .evaluate((first) => {
        const sheet = first.querySelector(".cv-preview-sheet");
        const body = first.querySelector(".cv-preview-paper-body");
        const heading = body.querySelector(".cv-entry h3, .cv-compact-entry h3");
        const description = body.querySelector(".cv-highlights");
        const list = body.querySelector(".cv-entry-list");
        const computed = (element) => getComputedStyle(element);
        return {
          sheetPadding: parseFloat(computed(sheet).paddingTop),
          textSize: parseFloat(computed(sheet).fontSize),
          headingSize: parseFloat(computed(heading).fontSize),
          descriptionSize: parseFloat(computed(description).fontSize),
          descriptionLineHeight: parseFloat(computed(description).lineHeight),
          listGap: parseFloat(computed(list).rowGap),
          bodyTop: body.getBoundingClientRect().top,
          firstTop: first.getBoundingClientRect().top,
        };
      });

  const preview = await metric();
  // Seven physical millimetres in a 96-dpi preview, not a second paper margin.
  expect(preview.sheetPadding).toBeGreaterThan(25);
  expect(preview.sheetPadding).toBeLessThan(28);

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  const printed = await metric();
  // @page provides the paper padding; the HTML sheet must not add it again.
  expect(printed.sheetPadding).toBe(0);
  for (const key of ["textSize", "headingSize", "descriptionSize", "descriptionLineHeight", "listGap"]) {
    expect(Math.abs(printed[key] - preview[key]), key + " changed between paper measurement and printing").toBeLessThan(0.8);
  }
  const topOffsets = await page.locator("#cv-page").evaluate((root) => {
    const ancestorMain = root.closest("main");
    const px = (node, prop) => parseFloat(getComputedStyle(node)[prop]) || 0;
    return {
      rootMargin: px(root, "marginTop"),
      rootPadding: px(root, "paddingTop"),
      mainMargin: ancestorMain ? px(ancestorMain, "marginTop") : 0,
      mainPadding: ancestorMain ? px(ancestorMain, "paddingTop") : 0,
    };
  });
  Object.entries(topOffsets).forEach(([name, value]) => expect(value, name).toBe(0));
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
});

test("CV Europass Minimal uses a rule-free date gutter and selectable Google Fonts", async ({ page }, testInfo) => {
  // No external network is necessary to test the selection and layout contract.
  const fontRequests = [];
  await page.route("https://fonts.googleapis.com/css2?**", async (route) => {
    fontRequests.push(route.request().url());
    await route.fulfill({ contentType: "text/css", body: "/* deterministic webfont fixture */" });
  });
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  const template = page.locator("#cv-template");
  const font = page.locator("#cv-font");
  await template.selectOption("europass-minimal");
  await expect(font).toHaveValue("stix-two-text");
  await expect(page.locator("#cv-document h1")).toHaveCSS("font-family", /STIX Two Text/);
  const layout = async (selector) =>
    page
      .locator(selector)
      .first()
      .evaluate((entry) => ({
        display: getComputedStyle(entry).display,
        headingDisplay: getComputedStyle(entry.querySelector(".cv-entry-heading")).display,
        dateLeft: entry.querySelector(".cv-meta").getBoundingClientRect().x < entry.querySelector("h3").getBoundingClientRect().x,
        border: getComputedStyle(entry).borderBottomWidth,
        alignment: getComputedStyle(entry.querySelector(".cv-meta")).textAlign,
      }));
  expect(await layout("#cv-sections .cv-entry")).toEqual({
    display: "grid",
    headingDisplay: "contents",
    dateLeft: true,
    border: "0px",
    alignment: "right",
  });
  const heading = page.locator("#cv-sections .cv-details > summary").first();
  await expect(heading).toHaveCSS("border-bottom-width", "0px");
  await expect(heading).toHaveCSS("font-weight", "400");
  await expect(page.locator("#cv-document h1")).toHaveCSS("font-weight", "400");
  await expect(page.locator("#cv-document h1")).toHaveCSS("text-align", "left");
  expect(await page.locator("#cv-sections").evaluate((el) => parseFloat(getComputedStyle(el).rowGap))).toBeCloseTo(41.6, 1);
  const sectionOrder = await page.locator("#cv-sections > [data-cv-section]").evaluateAll((nodes) => nodes.map((node) => node.dataset.cvTitle));
  expect(sectionOrder.slice(0, 3)).toEqual(["Education", "Professional Experience", "Manuscripts"]);
  for (const [value, family] of [
    ["dm-serif-display", "DM Serif Display"],
    ["eb-garamond", "EB Garamond"],
    ["fraunces", "Fraunces"],
    ["libre-baskerville", "Libre Baskerville"],
    ["newsreader", "Newsreader"],
    ["pt-serif", "PT Serif"],
    ["stix-two-text", "STIX Two Text"],
  ]) {
    await font.selectOption(value);
    await expect(page.locator("#cv-document h1")).toHaveCSS("font-family", new RegExp(family));
  }
  await expect.poll(() => fontRequests.filter((url) => url.includes("family=PT+Serif")).length).toBe(1);
  await expect.poll(() => fontRequests.filter((url) => url.includes("family=STIX+Two+Text")).length).toBe(1);
  await page.locator("#cv-preview").click();
  expect(await layout(".cv-preview-paper-body .cv-entry")).toEqual({
    display: "grid",
    headingDisplay: "contents",
    dateLeft: true,
    border: "0px",
    alignment: "right",
  });
  await expect(page.locator(".cv-preview-paper-body h1").first()).toHaveCSS("font-family", /STIX Two Text/);
  expect(
    await page
      .locator(".cv-preview-paper-body .cv-section")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).marginBottom))
  ).toBeCloseTo((8 * 96) / 72, 1);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  expect(await layout(".cv-preview-paper-body .cv-entry")).toEqual({
    display: "grid",
    headingDisplay: "contents",
    dateLeft: true,
    border: "0px",
    alignment: "right",
  });
  await expect(page.locator(".cv-preview-paper-body h1").first()).toHaveCSS("font-weight", "400");
  await expect(page.locator(".cv-preview-paper-body h1").first()).toHaveCSS("font-family", /STIX Two Text/);
  if (testInfo.project.name === "desktop") {
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(pdf.byteLength).toBeGreaterThan(1000);
  }
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
  await template.selectOption("europass");
  await expect(page.locator(".cv-preview-paper-body .cv-section > h2").first()).not.toHaveCSS("border-bottom-width", "0px");
});

test("CV date offset moves both dates and text together in reading, paper preview and print", async ({ page }) => {
  await page.route("https://fonts.googleapis.com/css2?**", (route) => route.fulfill({ contentType: "text/css", body: "" }));
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-date-position-toggle").click();
  const slider = page.locator("#cv-date-offset");
  await expect(slider).toBeEnabled();
  await expect(slider).toHaveValue("-8");
  await expect(page.locator("#cv-date-offset-value")).toHaveText("-8 mm");
  await expect(page.locator("#cv-page-margin")).toHaveValue("latex");
  const measure = (selector) =>
    page
      .locator(selector)
      .first()
      .evaluate((body) => {
        const entry = body.querySelector("[data-cv-record]");
        const text = entry.querySelector(".cv-entry-heading > div").getBoundingClientRect().left;
        const date = entry.querySelector(".cv-meta").getBoundingClientRect().right;
        return { text, date, gap: text - date };
      });
  const setOffset = (value) =>
    slider.evaluate((element, offset) => {
      element.value = offset;
      element.dispatchEvent(new Event("input", { bubbles: true }));
    }, value);
  const assertMovement = (before, after) => {
    expect(after.text - before.text).toBeGreaterThan(15);
    expect(after.date - before.date).toBeGreaterThan(15);
    expect(after.gap).toBeCloseTo(before.gap, 1);
  };
  const readingBefore = await measure("#cv-document");
  await setOffset("5");
  assertMovement(readingBefore, await measure("#cv-document"));
  await expect(page.locator("#cv-date-offset-value")).toHaveText("+5 mm");
  await page.locator("#cv-preview").click();
  const paper = ".cv-preview-paper-body";
  const paperAfter = await measure(paper);
  await setOffset("0");
  const paperBefore = await measure(paper);
  assertMovement(paperBefore, paperAfter);
  await setOffset("5");
  expect(await page.evaluate(() => localStorage.getItem("cv-date-horizontal-offset-v1"))).toBe("5");
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-template").selectOption("europass-minimal");
  await expect(slider).toHaveValue("5");
  await page.locator("#cv-preview").click();
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  const print = await measure(paper);
  expect(print.gap).toBeGreaterThan(0);
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
  await page.locator("#cv-reset").click();
  await expect(slider).toHaveValue("-8");
  expect(await page.evaluate(() => localStorage.getItem("cv-date-horizontal-offset-v1"))).toBeNull();
});

test("CV individual entry order survives preview, native print, reload and reset", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-entry-picker > summary").click();
  const group = page.locator("#cv-entry-options fieldset").filter({ has: page.locator("legend", { hasText: /^Education$/ }) });
  const rows = group.locator(".cv-entry-order-item");
  const source = page.locator('#cv-document [data-cv-section="education"] [data-cv-record] h3');
  const original = await source.allTextContents();
  await rows.first().locator('[data-cv-entry-move="down"]').click();
  await expect(source).toHaveText([...original].reverse());
  await expect(rows.first()).toContainText("Actuarial Science");
  await rows.first().locator("input").uncheck();
  await page.locator("#cv-preview").click();
  const paper = page.locator("#cv-paged-preview [data-cv-graduation-key] h3");
  await expect(paper).toHaveCount(1);
  await rows.first().locator("input").check();
  await expect(paper).toHaveText([...original].reverse());
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(paper).toHaveText([...original].reverse());
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
  await page.reload({ waitUntil: "networkidle" });
  await expect(source).toHaveText([...original].reverse());
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-reset").click();
  await expect(source).toHaveText(original);
  expect(await page.evaluate(() => localStorage.getItem("cv-entry-order-v1"))).toBeNull();
});

test("CV Europass Minimal text column slider moves the shared boundary without changing page margins", async ({ page }) => {
  await page.route("https://fonts.googleapis.com/css2?**", (route) =>
    route.fulfill({ contentType: "text/css", body: "/* deterministic webfont fixture */" })
  );
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  const template = page.locator("#cv-template");
  const slider = page.locator("#cv-content-boundary");
  const output = page.locator("#cv-content-boundary-value");
  const pageRule = () => page.locator("#cv-page-size").textContent();
  await expect(slider).toBeDisabled();
  await template.selectOption("europass-minimal");
  await expect(slider).toBeEnabled();
  await expect(slider).toHaveValue("20");
  await expect(output).toHaveText("20%");
  await page.locator("#cv-preview").click();
  const paper = page.locator("#cv-paged-preview .cv-preview-paper-body").first();
  const geometry = () =>
    paper.evaluate((body) => {
      const sheet = body.closest(".cv-preview-sheet");
      const x = (selector) => body.querySelector(selector).getBoundingClientRect().left - body.getBoundingClientRect().left;
      const entry = x(".cv-entry-heading > div");
      return {
        entry,
        name: x(".cv-intro h1"),
        contact: x(".cv-contact"),
        profile: x(".cv-research-profile"),
        heading: x(".cv-section > h2"),
        padding: getComputedStyle(sheet).paddingLeft,
      };
    });
  const assertAligned = (g) => {
    for (const key of ["name", "contact", "profile", "heading"]) {
      expect(Math.abs(g[key] - g.entry), key).toBeLessThan(3);
    }
  };
  const before = await geometry();
  const ruleBefore = await pageRule();
  assertAligned(before);
  await slider.evaluate((element) => {
    element.value = "15";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(output).toHaveText("15%");
  const after = await geometry();
  assertAligned(after);
  expect(after.entry).toBeLessThan(before.entry - 15);
  expect(after.padding).toBe(before.padding);
  expect(await pageRule()).toBe(ruleBefore);
  expect(await page.evaluate(() => localStorage.getItem("cv-content-boundary-v1"))).toBe("15");
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await template.selectOption("europass-minimal");
  await expect(slider).toHaveValue("15");
  await page.locator("#cv-preview").click();
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  assertAligned(await geometry());
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
  await page.locator("#cv-reset").click();
  await expect(slider).toHaveValue("20");
  expect(await page.evaluate(() => localStorage.getItem("cv-content-boundary-v1"))).toBeNull();
});

test("CV Europass Minimal aligns its header with the entry column and right-aligns dates", async ({ page }) => {
  await page.route("https://fonts.googleapis.com/css2?**", (route) =>
    route.fulfill({ contentType: "text/css", body: "/* deterministic webfont fixture */" })
  );
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });

  const degrees = page.locator('#cv-document [data-cv-section="education"] .cv-date');
  await expect(degrees).toHaveText(["Dec 2022 — Dec 2026", "Aug 2021 — May 2025"]);
  await expect(page.locator("#cv-graduation-data-science")).toHaveValue("Dec 2026");
  await expect(page.locator("#cv-graduation-actuarial-science")).toHaveValue("May 2025");

  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-template").selectOption("europass-minimal");
  const readingAlignment = await page.locator("#cv-document .cv-intro").evaluate((node) => {
    const profile = node.querySelector(".cv-research-profile").getBoundingClientRect();
    const name = node.querySelector("h1").getBoundingClientRect();
    const contact = node.querySelector(".cv-contact").getBoundingClientRect();
    const main = node.parentElement.querySelector(".cv-content .cv-entry .cv-entry-heading > div").getBoundingClientRect();
    return {
      nameToProfile: name.left - profile.left,
      contactToProfile: contact.left - profile.left,
      profileToMain: profile.left - main.left,
    };
  });
  for (const [key, offset] of Object.entries(readingAlignment)) {
    expect(Math.abs(offset), `reading ${key}`).toBeLessThan(3);
  }
  const checkHeader = async (paper) => {
    const intro = paper.locator(".cv-intro").first();
    await expect(intro.locator(".cv-research-profile")).toHaveCSS("text-align", "justify");
    await expect(intro.locator(".cv-contact")).toHaveCSS("justify-content", "flex-start");
    await expect(intro.locator(".cv-contact")).toHaveCSS("text-align", "left");
    const contactMarginTop = await intro.locator(".cv-contact").evaluate((element) => parseFloat(getComputedStyle(element).marginTop));
    expect(contactMarginTop, "preserve contact-link vertical spacing").toBeGreaterThan(0);
    await expect(intro.locator("h1")).toHaveCSS("text-align", "left");
    await expect(intro.locator(".cv-contact a")).toHaveText(["heriberto.espinomo@udlap.mx", "LinkedIn", "GitHub", "ORCID", "Portfolio"]);
    const geometry = await intro.evaluate((node) => {
      const body = node.closest(".cv-preview-paper-body");
      const sheet = node.closest(".cv-preview-sheet");
      const paperBox = sheet.getBoundingClientRect();
      const style = getComputedStyle(sheet);
      const leftMargin = paperBox.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
      const rightMargin = paperBox.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
      const header = node.getBoundingClientRect();
      const profileNode = node.querySelector(".cv-research-profile");
      const profile = profileNode.getBoundingClientRect();
      const profileStyle = getComputedStyle(profileNode);
      const introStyle = getComputedStyle(node);
      const entryNode = body.querySelector(".cv-entry");
      const entry = entryNode.getBoundingClientRect();
      const metaNode = body.querySelector(".cv-entry .cv-meta");
      const meta = metaNode.getBoundingClientRect();
      const metadataTextRight = Array.from(metaNode.querySelectorAll(".cv-date, .cv-location, .cv-credential")).reduce((right, element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return Math.max(right, range.getBoundingClientRect().right);
      }, meta.left);
      const metaStyle = getComputedStyle(metaNode);
      const main = body.querySelector(".cv-entry .cv-entry-heading > div").getBoundingClientRect();
      const heading = body.querySelector(".cv-section > h2").getBoundingClientRect();
      const contact = node.querySelector(".cv-contact").getBoundingClientRect();
      const name = node.querySelector("h1").getBoundingClientRect();
      return {
        headerLeft: header.left - leftMargin,
        headerRight: rightMargin - header.right,
        dateRightAlignment: meta.right - metadataTextRight,
        dateTextAlign: metaStyle.textAlign,
        dateItemsAlign: metaStyle.alignItems,
        contentAlignment: main.left - heading.left,
        profileToMain: profile.left - main.left,
        profileMarginLeft: profileStyle.marginLeft,
        introInset: introStyle.getPropertyValue("--cv-intro-inset").trim(),
        profileLeft: profile.left,
        mainLeft: main.left,
        entryLeft: entry.left,
        entryWidth: entry.width,
        paperBodyWidth: body.getBoundingClientRect().width,
        nameToProfile: name.left - profile.left,
        contactToProfile: contact.left - profile.left,
        profileAfterDateText: profile.left - metadataTextRight,
      };
    });
    for (const key of ["headerLeft", "headerRight", "dateRightAlignment", "contentAlignment", "profileToMain", "nameToProfile", "contactToProfile"]) {
      expect(Math.abs(geometry[key]), `${key}: ${JSON.stringify(geometry)}`).toBeLessThan(3);
    }
    expect(geometry.dateTextAlign).toBe("right");
    expect(geometry.dateItemsAlign).toBe("flex-end");
    expect(geometry.profileAfterDateText).toBeGreaterThan(0);
  };

  await page.locator("#cv-preview").click();
  const paper = page.locator("#cv-paged-preview .cv-preview-paper-body").first();
  await checkHeader(paper);
  await page.locator("#cv-paper").selectOption("letter");
  await checkHeader(page.locator("#cv-paged-preview .cv-preview-paper-body").first());
  await page.locator("#cv-paper").selectOption("a4");

  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await checkHeader(page.locator("#cv-paged-preview .cv-preview-paper-body").first());
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
});

test("CV migrates the old Data Science expected date while preserving manual graduation edits", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.evaluate(() =>
    localStorage.setItem(
      "cv-graduation-text-v1",
      JSON.stringify({
        "data-science": "Dec 2027 (expected)",
        "actuarial-science": "Dec 2026 (expected)",
      })
    )
  );
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator('#cv-document [data-cv-section="education"] .cv-date')).toHaveText(["Dec 2022 — Dec 2026", "Aug 2021 — May 2025"]);
});

test("CV Skills uses plain comma-separated categories and includes languages in every template", async ({ page }) => {
  await page.route("https://fonts.googleapis.com/css2?**", (route) => route.fulfill({ contentType: "text/css", body: "" }));
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  const skills = page.locator('#cv-sections [data-cv-section="technical-skills"]');
  const languageText = "Spanish (Native), English (C1), German (A1), French (A1)";
  for (const template of ["personal", "harvard", "europass", "europass-minimal", "minimal", "editorial", "professional"]) {
    await page.locator("#cv-template").selectOption(template);
    await expect(skills.locator("summary [role=heading]")).toHaveText("Skills");
    await expect(skills.locator(".cv-skills > div")).toHaveCount(19);
    for (const keyword of [
      "Microsoft 365 (Excel, Word, PowerPoint, Outlook, Teams, Access)",
      "Amazon Web Services (AWS)",
      "Microsoft Azure",
      "Software as a Service (SaaS)",
      "Semidefinite Programming (SDP)",
      "Credit Scoring",
      "GitHub Actions",
      "Power BI",
    ]) {
      await expect(skills.locator(".cv-skills")).toContainText(keyword);
    }
    await expect(skills.locator(".cv-skills dd").first()).toHaveText("Python, Julia, C++, C, R, Java, SQL, VBA, Mosel");
    await expect(skills.locator(".cv-skills")).not.toContainText(" · ");
    await expect(skills.locator(".cv-language-skills dd")).toHaveText(languageText);
    await expect(page.locator('#cv-sections [data-cv-section="languages"]')).toHaveCount(0);
  }
  await page.locator("#cv-preview").click();
  await expect(page.locator(".cv-preview-paper-body .cv-language-skills dd")).toHaveText(languageText);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator(".cv-preview-paper-body .cv-language-skills dd")).toHaveText(languageText);
  await expect(page.locator(".cv-preview-paper-body .cv-skills dd").first()).toContainText("Python, Julia, C++");
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
});

test("CV selected software records omit all icons and AbaQuant uses the light Q", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const check = async (container) => {
    for (const name of ["AwesomeFigures", "Docling Math", "Trend Estimation"]) {
      const record = container.locator(".cv-entry, .cv-compact-entry").filter({ has: page.locator(".cv-organization", { hasText: name }) });
      await expect(record).toHaveCount(1);
      await expect(record.locator(".cv-org-symbol, .cv-org-icon, .cv-org-logo")).toHaveCount(0);
    }
    const aba = container
      .locator(".cv-entry, .cv-compact-entry")
      .filter({ has: page.locator(".cv-entry-name", { hasText: "AbaQuant — Financial Mathematics Python Library" }) });
    await expect(aba.locator(".cv-org-logo")).toHaveAttribute("src", /AbaQuant\/AbaQuant\/main\/docs\/_static\/q_light\.png$/);
  };
  await check(page.locator("#cv-document"));
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  await check(page.locator("#cv-paged-preview"));
});

test("CV honours separate both scholarships and the inaugural Mexican Putnam selection", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const cv = page.locator("#cv-document");
  await expect(cv.locator('[data-cv-section="education"]')).not.toContainText("Scholarship");
  const awards = cv.locator('[data-cv-section="awards"]');
  await expect(awards.locator("summary [role=heading]")).toHaveText("Honours and Awards");
  await expect(awards.locator("[data-cv-record]")).toHaveCount(8);
  const scholarships = awards.locator("[data-cv-record]").filter({ hasText: "Academic Scholarship" });
  await expect(scholarships).toHaveCount(2);
  await expect(scholarships.locator(".cv-date")).toHaveText(["Aug 2021 — May 2025", "Aug 2021 — Dec 2026"]);
  await expect(scholarships.filter({ hasText: "Actuarial Science" })).toContainText("40%");
  await expect(scholarships.filter({ hasText: "Data Science" })).toContainText("40%");
  const putnam = awards.locator("[data-cv-record]").filter({ hasText: "William Lowell Putnam Mathematical Competition" });
  await expect(putnam).toHaveCount(2);
  await expect(putnam.nth(0)).toContainText("top 10 Putnam representatives in 2024.");
  await expect(putnam.nth(1)).toContainText("top 10 Putnam representatives in 2025.");
  await expect(putnam.nth(1)).not.toContainText("Inaugural Mexican Cohort");
  await expect(putnam.locator(".cv-highlights li")).toHaveCount(2);
  await expect(putnam.locator(".cv-date")).toHaveText(["Dec 2024", "Dec 2025"]);
  await expect(putnam.locator(".cv-location")).toHaveText(["Puebla, Mexico", "Puebla, Mexico"]);
  await expect(putnam.locator('a[href*="maa.org/news/"]')).toHaveCount(0);
  await expect(scholarships.locator(".cv-location")).toHaveText(["Puebla, Mexico", "Puebla, Mexico"]);
  const leading = awards.locator("[data-cv-record]");
  await expect(leading.nth(0)).toContainText("Inaugural Mexican Cohort");
  await expect(leading.nth(1)).toContainText("Selected Representative");
  await expect(leading.nth(2)).toContainText("Actuarial Science");
  await expect(leading.nth(3)).toContainText("Data Science");
  await expect(cv.locator('[data-cv-section="selected-extracurricular-activities"]')).toContainText("2025");
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  await expect(page.locator("#cv-paged-preview")).toContainText("Inaugural Mexican Cohort");
  const printedPutnam = page.locator("#cv-paged-preview [data-cv-record]").filter({ hasText: "Selected Representative" });
  await expect(printedPutnam.locator(".cv-date")).toHaveText(["Dec 2024", "Dec 2025"]);
  await expect(printedPutnam.locator('a[href*="maa.org/news/"]')).toHaveCount(0);
  await expect(page.locator("#cv-paged-preview .cv-entry-role").filter({ hasText: "Academic Scholarship" })).toHaveCount(2);
});

test("CV Europass Minimal aligns Skills values and headings with the entry content gutter", async ({ page }) => {
  await page.route("https://fonts.googleapis.com/css2?**", (route) => route.fulfill({ contentType: "text/css", body: "" }));
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-template").selectOption("europass-minimal");
  const assertAligned = async (selector) => {
    const metrics = await page
      .locator(selector)
      .first()
      .evaluate((skills) => {
        const rows = [...skills.querySelectorAll(":scope > div")];
        const first = rows[0].querySelector("dd").getBoundingClientRect().left;
        const section = skills.closest(".cv-section");
        const heading = section.querySelector("summary, h2");
        return {
          drift: Math.max(...rows.map((row) => Math.abs(row.querySelector("dd").getBoundingClientRect().left - first))),
          labelAlignment: getComputedStyle(rows[0].querySelector("dt")).textAlign,
          headingDrift: Math.abs(heading.getBoundingClientRect().left - first),
        };
      });
    expect(metrics.drift).toBeLessThan(1);
    expect(metrics.labelAlignment).toBe("right");
    expect(metrics.headingDrift).toBeLessThan(2);
  };
  await assertAligned("#cv-document .cv-skills");
  await page.locator("#cv-preview").click();
  await assertAligned(".cv-preview-paper-body .cv-skills");
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await assertAligned(".cv-preview-paper-body .cv-skills");
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
});

test("CV complete Skills inventory survives multi-page preview and native printing", async ({ page }) => {
  await page.route("https://fonts.googleapis.com/css2?**", (route) => route.fulfill({ contentType: "text/css", body: "" }));
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-template").selectOption("europass-minimal");
  const rows = (selector) =>
    page
      .locator(selector)
      .evaluateAll((nodes) => nodes.map((node) => [node.querySelector("dt").textContent.trim(), node.querySelector("dd").textContent.trim()]));
  const expected = await rows("#cv-document .cv-skills > div");
  expect(expected).toHaveLength(19);
  expect(expected[expected.length - 1][0]).toBe("Languages");
  await page.locator("#cv-preview").click();
  expect(await rows("#cv-paged-preview .cv-skills > div")).toEqual(expected);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  expect(await rows("#cv-paged-preview .cv-skills > div")).toEqual(expected);
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
});

test("CV scholarship end dates follow degree editor and Short Skills is reversible in reading and print", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const source = page.locator("#cv-document");
  const skills = source.locator(".cv-skills");
  const rows = (selector) =>
    page
      .locator(selector)
      .evaluateAll((nodes) => nodes.map((node) => [node.querySelector("dt").textContent.trim(), node.querySelector("dd").textContent.trim()]));
  const full = await rows("#cv-document .cv-skills > div");
  expect(full).toHaveLength(19);
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-graduation-editor > summary").click();
  await page.locator("#cv-graduation-data-science").fill("Jun 2027");
  await page.locator("#cv-graduation-actuarial-science").fill("Dec 2028");
  const awardDate = (container, key) => container.locator('[data-cv-scholarship-key="' + key + '"] .cv-date');
  await expect(awardDate(source, "data-science")).toHaveText("Aug 2021 — Jun 2027");
  await expect(awardDate(source, "actuarial-science")).toHaveText("Aug 2021 — Dec 2028");
  const short = page.locator("#cv-short-skills");
  await short.click();
  await expect(short).toHaveAttribute("aria-pressed", "true");
  await expect(skills.locator("> div:not([hidden])")).toHaveCount(15);
  const filtered = await rows("#cv-document .cv-skills > div:not([hidden])");
  expect(filtered.flat().join(" ")).not.toContain("Stochastic Calculus");
  expect(filtered.flat().join(" ")).not.toContain("Predictive Modeling");
  expect(filtered.flat().join(" ")).toContain("Python");
  expect(filtered.flat().join(" ")).toContain("pytest");
  expect(filtered[filtered.length - 1][0]).toBe("Languages");
  await page.locator("#cv-preview").click();
  const paper = page.locator("#cv-paged-preview");
  expect(await rows("#cv-paged-preview .cv-skills > div")).toEqual(filtered);
  await expect(awardDate(paper, "data-science")).toHaveText("Aug 2021 — Jun 2027");
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  expect(await rows("#cv-paged-preview .cv-skills > div")).toEqual(filtered);
  await expect(awardDate(paper, "actuarial-science")).toHaveText("Aug 2021 — Dec 2028");
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await short.click();
  expect(await rows("#cv-paged-preview .cv-skills > div")).toEqual(full);
  await page.locator("#cv-reset").click();
  await expect(short).toHaveAttribute("aria-pressed", "false");
  await expect(awardDate(source, "data-science")).toHaveText("Aug 2021 — Dec 2026");
  expect(await rows("#cv-document .cv-skills > div")).toEqual(full);
});

test("CV OIMU 2026 participation is visible in reading and print", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const record = (container) =>
    container.locator("[data-cv-record]").filter({ hasText: "XXIX Olimpiada Iberoamericana de Matemática Universitaria (OIMU)" });
  const entry = record(page.locator('#cv-sections [data-cv-section="selected-extracurricular-activities"]'));
  await expect(entry).toHaveCount(1);
  await expect(entry.locator(".cv-date")).toHaveText("Dec 2026");
  await expect(entry.locator(".cv-entry-role")).toHaveText("Competitor");
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  await expect(record(page.locator("#cv-paged-preview"))).toHaveCount(1);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(record(page.locator("#cv-paged-preview"))).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
});

test("CSDA spectral PLS manuscript appears in Papers and CV", async ({ page }) => {
  const detailPage = "spectral-algorithms-pls-selection.html";
  const manuscriptPdf = "spectral-methods-smoothing-parameter-selection.pdf";
  const supplementPdf = "spectral-methods-smoothing-parameter-selection-supplement.pdf";
  await page.goto("/al-folio/papers/", { waitUntil: "networkidle" });
  const card = page.locator("#submitted-manuscripts .portfolio-card").filter({ has: page.locator(`h3 a[href$="${detailPage}"]`) });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("Under Review");
  await card.locator("h3 a").click();
  await expect(page.locator(".portfolio-detail")).toContainText("Daniela Cortés-Toto");
  await expect(page.locator(`.portfolio-actions a[href$="${manuscriptPdf}"]`)).toHaveCount(1);
  await expect(page.locator(`.portfolio-actions a[href$="${supplementPdf}"]`)).toHaveCount(1);
  await expect(page.locator(`#supplementary-material figure a[href$="${supplementPdf}"] img`)).toBeVisible();
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const records = page.locator('#cv-document [data-cv-section="manuscripts"] [data-cv-record]');
  for (const pdf of [manuscriptPdf, supplementPdf]) {
    const record = records.filter({ has: page.locator(`.cv-links a[href$="${pdf}"]`) });
    await expect(record).toHaveCount(1);
    await expect(record).toContainText("Under Review");
  }
  const packageRecord = page.locator('#cv-document [data-cv-section="completed-research"] [data-cv-record]').filter({
    has: page.locator(`.cv-links a[href$="${detailPage}"]`),
  });
  await expect(packageRecord.locator(".cv-entry-name")).toHaveText("Spectral Methods for Smoothing Parameter Selection");
  await expect(packageRecord.locator('.cv-links a[href$="/releases/tag/v1.0.1"]')).toBeVisible();
});

test("CV mathematics competitions display official titles instead of generic subtitles", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const records = [
    ["XXIX Olimpiada Iberoamericana de Matemática Universitaria (OIMU)", "Dec 2026"],
    ["William Lowell Putnam Mathematical Competition", "Dec 2024, Dec 2025"],
    ["Olimpiada Mexicana Universitaria de Matemáticas (OMUM)", "Jun 2025, May 2026"],
  ];
  const check = async (container) => {
    for (const [title, date] of records) {
      // Putnam has two selection honours and one competition activity.
      // Restrict this assertion to the Competitor activity rather than counting both CV sections.
      const record = container.locator("[data-cv-record]").filter({ hasText: title }).filter({ hasText: "Competitor" });
      await expect(record).toHaveCount(1);
      await expect(record.locator(".cv-entry-name")).toHaveText(title);
      await expect(record.locator(".cv-date")).toHaveText(date);
    }
  };
  await check(page.locator('#cv-document [data-cv-section="selected-extracurricular-activities"]'));
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  // Paper pagination rebuilds section wrappers, so query records from the
  // preview root rather than relying on source-only data-cv-section metadata.
  await check(page.locator("#cv-paged-preview"));
});

test("CV DataCamp courses show November 2025 without credential IDs in reading and paper", async ({ page }) => {
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const check = async (root) => {
    for (const title of [
      "Intermediate Deep Learning with PyTorch",
      "Introduction to Deep Learning with PyTorch",
      "Spoken Language Processing in Python",
    ]) {
      const record = root.locator("[data-cv-record]").filter({ hasText: title });
      await expect(record).toHaveCount(1);
      await expect(record.locator(".cv-date")).toHaveText("Nov 2025");
      await expect(record.locator(".cv-credential")).toHaveCount(0);
      await expect(record.locator('a[href*="datacamp.com/completed/"]')).toHaveCount(1);
    }
  };
  await check(page.locator("#cv-document"));
  await page.locator("#cv-panel-toggle").click();
  await page.locator("#cv-preview").click();
  await check(page.locator("#cv-paged-preview"));
});

test("Max-Cut first-author manuscript appears in Papers and CV under review", async ({ page }) => {
  await page.goto("/al-folio/papers/", { waitUntil: "networkidle" });
  const card = page.locator("#submitted-manuscripts .portfolio-card").filter({ hasText: "Hyperplane sweep rounding for the maximum cut problem" });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("Under Review");
  await expect(card).toContainText("Applied Soft Computing");
  await card.locator("h3 a").click();
  await expect(page.locator('.portfolio-actions a[href="/al-folio/papers/hyperplane-sweep-rounding-max-cut.pdf"]')).toHaveCount(1);
  await page.goto("/al-folio/cv/", { waitUntil: "networkidle" });
  const entry = page.locator('#cv-document [data-cv-section="manuscripts"] [data-cv-record]').filter({
    hasText: "Hyperplane sweep rounding for the maximum cut problem",
  });
  await expect(entry).toHaveCount(1);
  await expect(entry).toContainText("First Author");
  await expect(entry).toContainText("Applied Soft Computing");
  await expect(entry).toContainText("Under Review");
  await expect(entry.locator(".cv-date")).toHaveText("Dec 2026");
});
