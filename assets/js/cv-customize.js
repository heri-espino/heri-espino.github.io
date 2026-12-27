/* Browser-only CV configurator. The original YAML order remains readable without JS. */
(() => {
  "use strict";

  const root = document.getElementById("cv-page");
  if (!root) return;

  // Swap the fallback pictogram only after the institution's logo loads.
  // Broken or blocked remote images leave the existing icon intact.
  root.querySelectorAll("[data-cv-org-logo]").forEach((image) => {
    const fallback = image.parentElement?.querySelector(".cv-org-icon");
    const reveal = () => {
      if (!image.naturalWidth) return;
      image.hidden = false;
      if (fallback) fallback.hidden = true;
    };
    image.addEventListener("load", reveal, { once: true });
    if (image.complete) reveal();
  });

  const controls = {
    order: document.getElementById("cv-order"),
    template: document.getElementById("cv-template"),
    font: document.getElementById("cv-font"),
    paper: document.getElementById("cv-paper"),
    density: document.getElementById("cv-density"),
    markers: document.getElementById("cv-markers"),
    palette: document.getElementById("cv-palette"),
    accent: document.getElementById("cv-custom-accent"),
    printUrls: document.getElementById("cv-print-urls"),
    size: document.getElementById("cv-text-size"),
    margin: document.getElementById("cv-page-margin"),
    shortCv: document.getElementById("cv-short-cv"),
  };
  const timeline = document.getElementById("cv-timeline");
  const timelineItems = document.getElementById("cv-timeline-items");
  const status = document.getElementById("cv-status");
  const resetButton = document.getElementById("cv-reset");
  const printButton = document.getElementById("cv-print");
  const previewButton = document.getElementById("cv-preview");
  const shortSkillsButton = document.getElementById("cv-short-skills");
  const previewHelp = document.getElementById("cv-preview-help");
  const sourceDocument = document.getElementById("cv-document");
  const pagedPreview = document.getElementById("cv-paged-preview");
  const panelToggle = document.getElementById("cv-panel-toggle");
  const settingsPanel = document.getElementById("cv-settings-panel");
  const printToggles = Array.from(root.querySelectorAll("[data-cv-print-toggle]"));
  const entryPicker = document.getElementById("cv-entry-picker");
  const entryCount = document.getElementById("cv-entry-count");
  const entrySearch = document.getElementById("cv-entry-search");
  const entryOptions = document.getElementById("cv-entry-options");
  const descriptionPicker = document.getElementById("cv-description-picker");
  const descriptionOptions = document.getElementById("cv-description-options");
  const allEntriesButton = document.getElementById("cv-entries-all");
  const noEntriesButton = document.getElementById("cv-entries-none");
  const toggles = Array.from(root.querySelectorAll("[data-cv-section-toggle]"));
  const sections = Array.from(root.querySelectorAll(".cv-content [data-cv-section]"));
  const phoneInput = document.getElementById("cv-phone");
  const phoneContact = sourceDocument?.querySelector(".cv-contact-phone");
  const profileInput = document.getElementById("cv-profile-text");
  const profileParagraph = sourceDocument?.querySelector(".cv-research-profile");
  const sectionOrderList = document.getElementById("cv-section-order-list");
  const sectionOrderRows = Array.from(sectionOrderList?.querySelectorAll("[data-cv-order-item]") || []);
  const sectionOrderPresetButtons = Array.from(root.querySelectorAll("[data-cv-order-preset]"));
  const datePositionToggle = document.getElementById("cv-date-position-toggle");
  const datePositionPanel = document.getElementById("cv-date-position-panel");
  const dateOffsetInput = document.getElementById("cv-date-offset");
  const dateOffsetOutput = document.getElementById("cv-date-offset-value");
  const boundaryInput = document.getElementById("cv-content-boundary");
  const boundaryOutput = document.getElementById("cv-content-boundary-value");

  if (
    Object.values(controls).some((element) => !element) ||
    !timeline ||
    !timelineItems ||
    !status ||
    !resetButton ||
    !printButton ||
    !previewButton ||
    !shortSkillsButton ||
    !previewHelp ||
    !sourceDocument ||
    !pagedPreview ||
    !panelToggle ||
    !settingsPanel ||
    !entryPicker ||
    !entryCount ||
    !entrySearch ||
    !entryOptions ||
    !descriptionPicker ||
    !descriptionOptions ||
    !allEntriesButton ||
    !noEntriesButton ||
    !phoneInput ||
    !phoneContact ||
    !profileInput ||
    !profileParagraph ||
    !datePositionToggle ||
    !datePositionPanel ||
    !dateOffsetInput ||
    !dateOffsetOutput ||
    !boundaryInput ||
    !boundaryOutput ||
    !sectionOrderList ||
    sectionOrderPresetButtons.length !== 2 ||
    sectionOrderRows.length !== sections.length
  )
    return;

  // Animate disclosure height without replacing native <details>/<summary>.
  // The user can still activate every section by keyboard, and reduced-motion
  // preferences, print and the paper preview never depend on animations.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  sourceDocument.querySelectorAll("#cv-sections > .cv-section > details.cv-details").forEach((detail) => {
    const summary = detail.querySelector(":scope > summary");
    if (!summary) return;
    let motion = null;
    summary.addEventListener("click", (event) => {
      if (root.dataset.cvPreview !== "reading" || root.dataset.cvPrinting === "true" || reducedMotion.matches) return;
      event.preventDefault();
      if (motion) motion.finish();
      const opening = !detail.open;
      const startHeight = detail.getBoundingClientRect().height;
      if (opening) detail.open = true;
      const endHeight = opening ? detail.scrollHeight : summary.getBoundingClientRect().height;
      detail.dataset.cvInteraction = opening ? "opening" : "closing";
      detail.style.overflow = "hidden";
      const animation = detail.animate([{ height: `${startHeight}px` }, { height: `${endHeight}px` }], {
        duration: 280,
        easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
      });
      motion = animation;
      animation.addEventListener(
        "finish",
        () => {
          if (motion !== animation) return;
          if (!opening) detail.open = false;
          detail.style.overflow = "";
          delete detail.dataset.cvInteraction;
          motion = null;
        },
        { once: true }
      );
    });
  });

  // Sort by the first calendar date, not by the present-day end of an ongoing role.
  // This is also correct for date ranges such as "Aug 2023 — Dec 2026 (expected)".
  const months = {
    jan: 0,
    feb: 1,
    mar: 2,
    apr: 3,
    may: 4,
    jun: 5,
    jul: 6,
    aug: 7,
    sep: 8,
    oct: 9,
    nov: 10,
    dec: 11,
  };
  const parseStartDate = (value) => {
    const raw = String(value || "");
    const match = raw.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+((?:19|20)\d{2})\b/i);
    if (match) return Date.UTC(Number(match[2]), months[match[1].toLowerCase()], 1);
    const year = raw.match(/\b((?:19|20)\d{2})\b/);
    return year ? Date.UTC(Number(year[1]), 0, 1) : null;
  };

  // Highlight full semantic lead-ins ("Stochastic geometry:"), not scattered
  // software tokens or a substring such as "Stochastic" inside a phrase.
  // Labels repeat across projects/courses; emphasize only their first occurrence.
  // The grouped timeline, paper preview and print clone this source DOM.
  const emphasizedLabels = new Set();
  root.querySelectorAll("#cv-document .cv-highlights li").forEach((item) => {
    const node = item.firstChild;
    if (!node || node.nodeType !== Node.TEXT_NODE) return;
    const source = node.nodeValue || "";
    const match = source.match(/^(\s*)([^:\n]{2,55}):(\s*)/);
    if (!match) return;
    const label = match[2].trim();
    const canonical = label.toLocaleLowerCase("en");
    if (emphasizedLabels.has(canonical)) return;
    emphasizedLabels.add(canonical);

    const fragment = document.createDocumentFragment();
    if (match[1]) fragment.appendChild(document.createTextNode(match[1]));
    const emphasized = document.createElement("span");
    emphasized.className = "cv-keyword";
    emphasized.textContent = label + ":";
    fragment.appendChild(emphasized);
    fragment.appendChild(document.createTextNode(source.slice(match[0].length - match[3].length)));
    node.replaceWith(fragment);
  });

  const entries = sections.flatMap((section, sectionIndex) =>
    Array.from(section.querySelectorAll("[data-cv-record]")).map((element, index) => ({
      element,
      section,
      sectionIndex,
      index,
      timestamp: parseStartDate(element.dataset.cvDate),
      included: true,
      label: element.querySelector("h3")?.textContent.trim() || "Unnamed entry",
      descriptionKey: element.dataset.cvDescriptionKey,
      workExperience: element.dataset.cvDescriptionWork === "true",
      hasDescription: Boolean(element.querySelector("[data-cv-description-content]")),
    }))
  );

  const shortDescriptionsStorageKey = "cv-short-descriptions-v1";
  const describedEntriesStorageKey = "cv-described-entry-ids-v1";
  let shortDescriptions = false;
  let describedEntryKeys = new Set();
  try {
    shortDescriptions = window.localStorage.getItem(shortDescriptionsStorageKey) === "true";
    const saved = JSON.parse(window.localStorage.getItem(describedEntriesStorageKey) || "[]");
    if (Array.isArray(saved)) describedEntryKeys = new Set(saved.filter((key) => typeof key === "string"));
  } catch (_error) {
    // Invalid or unavailable storage leaves the full CV and empty overrides intact.
  }
  controls.shortCv.checked = shortDescriptions;
  const descriptionControls = new Map();
  const describedEntries = entries.filter((item) => item.hasDescription && !item.workExperience);
  const descriptionGroups = new Map();
  describedEntries.forEach((item) => {
    if (!descriptionGroups.has(item.section)) descriptionGroups.set(item.section, []);
    descriptionGroups.get(item.section).push(item);
  });
  descriptionGroups.forEach((groupEntries, section) => {
    const group = document.createElement("fieldset");
    group.className = "cv-entry-option-group";
    const legend = document.createElement("legend");
    legend.textContent = section.dataset.cvTitle;
    group.appendChild(legend);
    groupEntries.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cv-description-option";
      row.dataset.cvDescriptionOption = item.descriptionKey;
      const label = document.createElement("label");
      label.className = "cv-entry-option";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = describedEntryKeys.has(item.descriptionKey);
      checkbox.setAttribute("aria-label", "Keep description for " + item.label);
      const title = document.createElement("span");
      title.textContent = item.label;
      label.append(checkbox, title);
      row.appendChild(label);
      group.appendChild(row);
      descriptionControls.set(item.descriptionKey, checkbox);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) describedEntryKeys.add(item.descriptionKey);
        else describedEntryKeys.delete(item.descriptionKey);
        try {
          window.localStorage.setItem(describedEntriesStorageKey, JSON.stringify([...describedEntryKeys]));
        } catch (_error) {
          // Selection remains active for this session when storage is unavailable.
        }
        render();
      });
    });
    descriptionOptions.appendChild(group);
  });
  const syncDescriptionVisibility = () => {
    for (const item of entries) {
      if (!item.hasDescription) continue;
      const visible = !shortDescriptions || item.workExperience || describedEntryKeys.has(item.descriptionKey);
      item.element.dataset.cvDescriptionHidden = visible ? "false" : "true";
    }
  };

  // The public YAML description is the default. Only the current browser's
  // optional override changes the live source DOM and its printable clones.
  // Never interpret arbitrary user text as markup or change repository data.
  const profileStorageKey = "cv-profile-text-v1";
  try {
    const savedProfile = window.localStorage.getItem(profileStorageKey);
    if (savedProfile !== null && savedProfile.length <= 20000) profileInput.value = savedProfile;
  } catch (_error) {
    // Disabled storage does not prevent in-session editing and printing.
  }
  const syncProfile = () => {
    profileParagraph.textContent = profileInput.value;
  };
  syncProfile();
  const persistProfile = () => {
    try {
      if (profileInput.value === profileInput.defaultValue) {
        window.localStorage.removeItem(profileStorageKey);
      } else {
        window.localStorage.setItem(profileStorageKey, profileInput.value);
      }
    } catch (_error) {
      // The visible CV and printed copies remain editable without persistence.
    }
  };

  // Private contact information is deliberately temporary: no storage or URL.
  const syncPhone = () => {
    const number = phoneInput.value.trim();
    phoneContact.textContent = number;
    phoneContact.hidden = number.length === 0;
  };
  phoneInput.value = "";
  syncPhone();

  // Both degree dates are independently editable in the current browser.
  // Reuse the original graduation key so older saved completion overrides
  // survive upgrades. Start-date edits use a separate browser-local key.
  // Underlying data-cv-date is the unmodified published YAML date, retained
  // for chronological sorting; only textContent changes in the rendered CV.
  const graduationStorageKey = "cv-graduation-text-v1";
  const graduationStartStorageKey = "cv-graduation-start-text-v1";
  const graduationInputs = Array.from(root.querySelectorAll("[data-cv-graduation-input]"));
  const graduationStartInputs = Array.from(root.querySelectorAll("[data-cv-graduation-start-input]"));
  const graduationStartFields = new Map(graduationStartInputs.map((input) => [input.dataset.cvGraduationStartInput, input]));
  const graduationRecords = new Map(
    Array.from(sourceDocument.querySelectorAll('[data-cv-section="education"] [data-cv-graduation-key]')).map((entry) => [
      entry.dataset.cvGraduationKey,
      entry,
    ])
  );
  const scholarshipRecords = new Map(
    Array.from(sourceDocument.querySelectorAll("[data-cv-scholarship-key]")).map((entry) => [entry.dataset.cvScholarshipKey, entry])
  );
  const syncGraduationDates = () => {
    for (const input of graduationInputs) {
      const record = graduationRecords.get(input.dataset.cvGraduationInput);
      const span = record?.querySelector(".cv-date");
      if (!span) continue;
      const startDate = graduationStartFields.get(input.dataset.cvGraduationInput)?.value || "";
      span.textContent = [startDate, input.value].filter((value) => value.length > 0).join(" — ");
      const scholarship = scholarshipRecords.get(input.dataset.cvGraduationInput);
      const scholarshipDate = scholarship?.querySelector(".cv-date");
      if (scholarshipDate) {
        // Both awards started Aug 2021; their end dates follow the corresponding degree.
        scholarshipDate.textContent = ["Aug 2021", input.value].filter(Boolean).join(" — ");
      }
    }
  };
  const restoreDegreeDates = (inputs, storageKey, datasetKey) => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "null");
      if (saved && typeof saved === "object" && !Array.isArray(saved)) {
        for (const input of inputs) {
          const stored = saved[input.dataset[datasetKey]];
          if (typeof stored === "string" && stored.length <= 300) {
            // Migrate both historical published defaults for completed degrees.
            // Preserve deliberate, nondefault overrides (such as Jun 2027).
            const legacyDefault =
              stored === "Dec 2026 (expected)" || (input.dataset.cvGraduationInput === "data-science" && stored === "Dec 2027 (expected)");
            const previousPublishedDefault =
              (storageKey === graduationStorageKey && input.dataset.cvGraduationInput === "actuarial-science" && stored === "Dec 2026") ||
              (storageKey === graduationStartStorageKey && input.dataset.cvGraduationStartInput === "data-science" && stored === "Aug 2021");
            input.value = (storageKey === graduationStorageKey && legacyDefault) || previousPublishedDefault ? input.defaultValue : stored;
          }
        }
      }
    } catch (_error) {
      // Private browsing, invalid old values, or disabled storage must not
      // interfere with editing, the published defaults or PDF printing.
    }
  };
  restoreDegreeDates(graduationInputs, graduationStorageKey, "cvGraduationInput");
  restoreDegreeDates(graduationStartInputs, graduationStartStorageKey, "cvGraduationStartInput");
  syncGraduationDates();
  const persistGraduationDates = () => {
    const saveFields = (inputs, storageKey, datasetKey) => {
      if (inputs.every((input) => input.value === input.defaultValue)) {
        window.localStorage.removeItem(storageKey);
      } else {
        const values = Object.fromEntries(inputs.map((input) => [input.dataset[datasetKey], input.value]));
        window.localStorage.setItem(storageKey, JSON.stringify(values));
      }
    };
    try {
      saveFields(graduationInputs, graduationStorageKey, "cvGraduationInput");
      saveFields(graduationStartInputs, graduationStartStorageKey, "cvGraduationStartInput");
    } catch (_error) {
      // The live edited CV and printed PDF still work without storage.
    }
  };

  // The date-gutter offset is a browser-local presentation preference.
  // Fine-tune the shared date/text boundary in Academic Europass Minimal.
  const dateOffsetStorageKey = "cv-date-horizontal-offset-v1";
  const defaultDateOffset = -8;
  const syncDateOffset = () => {
    const requested = Number(dateOffsetInput.value);
    const offset = Number.isFinite(requested) ? Math.max(-8, Math.min(8, Math.round(requested))) : 0;
    dateOffsetInput.value = String(offset);
    dateOffsetOutput.textContent = (offset > 0 ? "+" : "") + offset + " mm";
    dateOffsetInput.disabled = controls.template.value !== "europass-minimal";
    root.style.setProperty("--cv-date-horizontal-offset", offset + "mm");
  };
  const restoreDateOffset = () => {
    try {
      const stored = window.localStorage.getItem(dateOffsetStorageKey);
      const offset = stored === null ? defaultDateOffset : Number(stored);
      if (Number.isInteger(offset) && offset >= -8 && offset <= 8) dateOffsetInput.value = String(offset);
    } catch (_error) {
      // Storage disabled; the in-session control remains available.
    }
    syncDateOffset();
  };
  const persistDateOffset = () => {
    try {
      if (Number(dateOffsetInput.value) === defaultDateOffset) {
        window.localStorage.removeItem(dateOffsetStorageKey);
      } else {
        window.localStorage.setItem(dateOffsetStorageKey, dateOffsetInput.value);
      }
    } catch (_error) {
      // The visual adjustment remains active for this session.
    }
  };
  restoreDateOffset();

  // Entry order is browser-local and scoped to each canonical section.
  const entryOrderStorageKey = "cv-entry-order-v1";
  const entryControls = new Map();
  const entryGroups = new Map();
  let savedEntryOrder = {};
  try {
    const saved = JSON.parse(window.localStorage.getItem(entryOrderStorageKey) || "{}");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) savedEntryOrder = saved;
  } catch (_error) {
    // Invalid or unavailable storage leaves the authored order intact.
  }
  let draggedEntry = null;
  const syncEntryOrder = (section) => {
    const state = entryGroups.get(section);
    state.order.forEach((item, index) => {
      item.element.parentElement.appendChild(item.element);
      const control = entryControls.get(item);
      state.group.appendChild(control.row);
      control.up.disabled = index === 0;
      control.down.disabled = index === state.order.length - 1;
    });
  };
  const saveEntryOrder = () => {
    try {
      const values = Object.fromEntries(
        Array.from(entryGroups, ([section, state]) => [section.dataset.cvSection, state.order.map((item) => item.orderKey)])
      );
      window.localStorage.setItem(entryOrderStorageKey, JSON.stringify(values));
    } catch (_error) {
      // Reordering still works in this session.
    }
  };
  const moveEntry = (item, index) => {
    const state = entryGroups.get(item.section);
    const from = state.order.indexOf(item);
    if (index < 0 || index >= state.order.length || from === index) return;
    state.order.splice(from, 1);
    state.order.splice(index, 0, item);
    syncEntryOrder(item.section);
    saveEntryOrder();
    controls.order.value = "sections";
    render();
  };
  sections.forEach((section) => {
    const groupEntries = entries.filter((item) => item.section === section);
    if (!groupEntries.length) return;
    const group = document.createElement("fieldset");
    group.className = "cv-entry-option-group";
    const legend = document.createElement("legend");
    legend.textContent = section.dataset.cvTitle;
    group.appendChild(legend);
    const occurrences = new Map();
    groupEntries.forEach((item) => {
      const count = (occurrences.get(item.label) || 0) + 1;
      occurrences.set(item.label, count);
      item.orderKey = JSON.stringify([item.label, count]);
      const row = document.createElement("div");
      row.className = "cv-entry-order-item";
      const handle = document.createElement("span");
      handle.className = "cv-section-drag-indicator";
      handle.textContent = "⠿";
      handle.draggable = true;
      handle.setAttribute("aria-hidden", "true");
      const label = document.createElement("label");
      label.className = "cv-entry-option";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = true;
      checkbox.setAttribute("aria-label", "Include " + item.label);
      const title = document.createElement("span");
      title.textContent = item.label;
      label.append(checkbox, title);
      const actions = document.createElement("div");
      actions.className = "cv-section-order-actions";
      const makeMoveButton = (direction, symbol, delta) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = symbol;
        button.dataset.cvEntryMove = direction;
        button.setAttribute("aria-label", "Move " + item.label + " " + direction);
        button.addEventListener("click", () => {
          moveEntry(item, entryGroups.get(section).order.indexOf(item) + delta);
        });
        return button;
      };
      const up = makeMoveButton("up", "↑", -1);
      const down = makeMoveButton("down", "↓", 1);
      actions.append(up, down);
      row.append(handle, label, actions);
      group.appendChild(row);
      entryControls.set(item, { checkbox, label, group, row, up, down });
      checkbox.addEventListener("change", () => {
        item.included = checkbox.checked;
        render();
      });
      handle.addEventListener("dragstart", (event) => {
        draggedEntry = item;
        row.classList.add("is-dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", item.orderKey);
      });
      handle.addEventListener("dragend", () => {
        draggedEntry = null;
        row.classList.remove("is-dragging");
      });
      row.addEventListener("dragover", (event) => {
        if (!draggedEntry || draggedEntry.section !== section || draggedEntry === item) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      });
      row.addEventListener("drop", (event) => {
        if (!draggedEntry || draggedEntry.section !== section || draggedEntry === item) return;
        event.preventDefault();
        const order = entryGroups.get(section).order;
        const bounds = row.getBoundingClientRect();
        const after = event.clientY > bounds.top + bounds.height / 2;
        const from = order.indexOf(draggedEntry);
        let target = order.indexOf(item) + (after ? 1 : 0);
        if (from < target) target -= 1;
        const moved = draggedEntry;
        draggedEntry = null;
        entryControls.get(moved).row.classList.remove("is-dragging");
        moveEntry(moved, target);
      });
    });
    const saved = savedEntryOrder[section.dataset.cvSection];
    const byKey = new Map(groupEntries.map((item) => [item.orderKey, item]));
    const restored = Array.isArray(saved) ? [...new Set(saved)].filter((key) => byKey.has(key)).map((key) => byKey.get(key)) : [];
    const order = [...restored, ...groupEntries.filter((item) => !restored.includes(item))];
    entryGroups.set(section, { group, original: groupEntries, order });
    entryOptions.appendChild(group);
    syncEntryOrder(section);
  });

  // Only whitelisted values can alter @page. Never insert arbitrary user strings into CSS.
  const pageSizes = { a4: "A4", letter: "letter" };
  const pageMargins = { latex: "10mm", narrow: "8mm", standard: "13mm", wide: "19mm" };
  // One paper-column width controls the shared text boundary, not @page margins.
  const contentBoundaryStorageKey = "cv-content-boundary-v1";
  const defaultContentBoundary = 20;
  const syncContentBoundary = () => {
    const requested = Number(boundaryInput.value);
    const width = Number.isFinite(requested) ? Math.max(15, Math.min(32, Math.round(requested))) : defaultContentBoundary;
    boundaryInput.value = String(width);
    boundaryOutput.textContent = width + "%";
    boundaryInput.disabled = controls.template.value !== "europass-minimal";
    root.style.setProperty("--cv-paper-date-column", width + "%");
  };
  const restoreContentBoundary = () => {
    try {
      const stored = window.localStorage.getItem(contentBoundaryStorageKey);
      const width = stored === null ? defaultContentBoundary : Number(stored);
      if (Number.isInteger(width) && width >= 15 && width <= 32) boundaryInput.value = String(width);
    } catch (_error) {
      // Storage disabled; the live control remains available.
    }
    syncContentBoundary();
  };
  const persistContentBoundary = () => {
    try {
      if (Number(boundaryInput.value) === defaultContentBoundary) {
        window.localStorage.removeItem(contentBoundaryStorageKey);
      } else {
        window.localStorage.setItem(contentBoundaryStorageKey, boundaryInput.value);
      }
    } catch (_error) {
      // The visual adjustment remains active for this session.
    }
  };
  restoreContentBoundary();
  const paletteColors = {
    velvet: "#00166c",
    sapphire: "#123b63",
    teal: "#00686d",
    forest: "#225940",
    burgundy: "#7b2d42",
    graphite: "#363d48",
  };
  // Load only the selected Google Fonts family. The owner supplied these
  // families; no binary fonts are copied to the site.
  // The fixed catalog keeps external URLs independent of arbitrary input.
  const googleFonts = {
    "dm-serif-display": "DM+Serif+Display:ital@0;1",
    "eb-garamond": "EB+Garamond:ital,wght@0,400..800;1,400..800",
    fraunces: "Fraunces:ital,wght@0,100..900;1,100..900",
    "libre-baskerville": "Libre+Baskerville:ital,wght@0,400..700;1,400..700",
    newsreader: "Newsreader:ital,wght@0,200..800;1,200..800",
    "pt-serif": "PT+Serif:ital,wght@0,400;0,700;1,400;1,700",
    "stix-two-text": "STIX+Two+Text:ital,wght@0,400..700;1,400..700",
  };
  const requestedGoogleFonts = new Map();
  let pendingFont = Promise.resolve();
  const loadSelectedGoogleFont = () => {
    const selected = controls.font.value === "site" && controls.template.value === "europass-minimal" ? "stix-two-text" : controls.font.value;
    if (!Object.hasOwn(googleFonts, selected)) {
      pendingFont = Promise.resolve();
      return;
    }
    if (requestedGoogleFonts.has(selected)) {
      pendingFont = requestedGoogleFonts.get(selected);
      return;
    }
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "https://fonts.googleapis.com/css2?family=" + googleFonts[selected] + "&display=swap";
    pendingFont = new Promise((resolve) => {
      stylesheet.addEventListener(
        "load",
        () => {
          // Recalculate page breaks with the newly available face. Do not
          // rebuild the continuous native-print DOM during an active print.
          if (!printWasPrepared) renderPagedPreview();
          const faceName = selected
            .split("-")
            .map((word) => word[0].toUpperCase() + word.slice(1))
            .join(" ");
          const fontFamily =
            selected === "eb-garamond"
              ? "EB Garamond"
              : selected === "dm-serif-display"
                ? "DM Serif Display"
                : selected === "pt-serif"
                  ? "PT Serif"
                  : selected === "stix-two-text"
                    ? "STIX Two Text"
                    : faceName;
          const fontReady = document.fonts?.load('400 12px "' + fontFamily + '"');
          Promise.resolve(fontReady)
            .catch(() => {})
            .then(() => document.fonts?.ready)
            .then(() => {
              if (!printWasPrepared) renderPagedPreview();
              resolve();
            });
        },
        { once: true }
      );
      stylesheet.addEventListener(
        "error",
        () => {
          requestedGoogleFonts.delete(selected);
          stylesheet.remove();
          resolve();
        },
        { once: true }
      );
    });
    requestedGoogleFonts.set(selected, pendingFont);
    document.head.appendChild(stylesheet);
  };
  const templateDefaults = {
    personal: "#00104c",
    harvard: "#252525",
    europass: "#2176ac",
    "europass-minimal": "#303030",
    minimal: "#123b63",
    editorial: "#31536e",
    professional: "#27374d",
  };
  // Both views use the same controls. Only density has separate defaults:
  // readable/balanced on the full-width page and LaTeX-compact in paper/PDF.
  // Changing density in either view is remembered when switching back.
  const viewDensity = { reading: "balanced", paper: "latex" };
  // The paper preview must reveal sections that browser printing expands.
  // Restore a reader's disclosure choices upon returning to full-width mode.
  const paperDisclosureState = new Map();
  const setPreview = (mode) => {
    const previousMode = root.dataset.cvPreview;
    if (previousMode === "reading" || previousMode === "paper") {
      viewDensity[previousMode] = controls.density.value;
    }
    root.dataset.cvPreview = mode;
    controls.density.value = viewDensity[mode];
    const paper = mode === "paper";
    if (paper) {
      root.querySelectorAll("details.cv-details").forEach((detail) => {
        if (!paperDisclosureState.has(detail)) paperDisclosureState.set(detail, detail.open);
        detail.open = true;
      });
    } else {
      paperDisclosureState.forEach((wasOpen, detail) => {
        detail.open = wasOpen;
      });
      paperDisclosureState.clear();
    }
    previewButton.textContent = paper ? "Full-width view" : "Paper preview";
    previewButton.setAttribute("aria-pressed", String(paper));
    previewHelp.textContent = paper
      ? "LaTeX-compact paper preview by default. Page breaks are approximate; your browser's Print dialog shows the final pages."
      : "Balanced full-width reading by default. Switch to Paper preview for compact print pages.";
  };
  const pageStyle = document.createElement("style");
  pageStyle.id = "cv-page-size";
  document.head.appendChild(pageStyle);

  // Europass-inspired headings are presentation labels, not edits to CV YAML.
  const europassLabels = {
    Education: "Education and training",
    "Professional Experience": "Work experience",
    "Academic Experience": "Academic work experience",
    "Programming Experience": "Software development experience",
    Manuscripts: "Manuscripts",
    "Completed Research": "Completed Research",
    "Working Drafts & Notes": "Working Drafts & Notes",
    "Technical Skills": "Skills",
    Credentials: "Certificates and credentials",
    "Published Articles & Technical Writing": "Publications",
    "Selected Academic Projects": "Projects",
    Awards: "Honours and awards",
  };
  // The EU's standard order puts work experience before education/training,
  // followed by personal skills and optional additional information.
  // Reorder presentation nodes only; never mutate the original YAML or
  // independently selected inclusions.
  const sectionContainer = sourceDocument.querySelector("#cv-sections");
  const europassOrder = [
    "Professional Experience",
    "Programming Experience",
    "Academic Experience",
    "Education",
    "Credentials",
    "Schools",
    "Technical Skills",
    "Manuscripts",
    "Completed Research",
    "Working Drafts & Notes",
    "Published Articles & Technical Writing",
    "Selected Academic Projects",
    "Leadership",
    "Awards",
    "Selected Extracurricular Activities",
  ];
  // Ordering is independent of typography/template. Use the authored YAML
  // sequence by default; explicit presets and manual moves are browser-local.
  const sectionOrderStorageKey = "cv-section-order-v3";
  const defaultSectionIds = sections.map((section) => section.dataset.cvSection);
  const sectionById = new Map(sections.map((section) => [section.dataset.cvSection, section]));
  let customSectionIds = null;
  try {
    const saved = JSON.parse(window.localStorage.getItem(sectionOrderStorageKey) || "null");
    // Rename the old browser-only section ID without discarding the user's
    // customized ordering or introducing a duplicate section.
    const normalized = Array.isArray(saved)
      ? saved.filter((id) => id !== "languages").map((id) => (id === "submitted-manuscripts" ? "manuscripts" : id))
      : null;
    if (
      normalized &&
      normalized.length === defaultSectionIds.length &&
      new Set(normalized).size === normalized.length &&
      normalized.every((id) => sectionById.has(id))
    ) {
      customSectionIds = normalized;
    }
  } catch (_error) {
    // Storage can be disabled; reordering still works during this visit.
  }
  const usesEuropeanLabels = () => ["europass", "europass-minimal"].includes(root.dataset.cvTemplate);
  const europassSectionIds = [...sections]
    .sort((a, b) => {
      const ai = europassOrder.indexOf(a.dataset.cvTitle);
      const bi = europassOrder.indexOf(b.dataset.cvTitle);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    })
    .map((section) => section.dataset.cvSection);
  const orderPresets = { original: defaultSectionIds, europass: europassSectionIds };
  const orderedSections = () => (customSectionIds || defaultSectionIds).map((id) => sectionById.get(id));
  const renderSectionOrderControls = () => {
    const ids = orderedSections().map((section) => section.dataset.cvSection);
    for (const button of sectionOrderPresetButtons) {
      const preset = orderPresets[button.dataset.cvOrderPreset];
      button.setAttribute("aria-pressed", String(preset.every((id, index) => id === ids[index])));
    }
    ids.forEach((id, index) => {
      const row = sectionOrderRows.find((candidate) => candidate.dataset.cvOrderItem === id);
      if (!row) return;
      sectionOrderList.appendChild(row);
      row.querySelector('[data-cv-move="up"]').disabled = index === 0;
      row.querySelector('[data-cv-move="down"]').disabled = index === ids.length - 1;
    });
  };
  const saveSectionOrder = (ids) => {
    customSectionIds = [...ids];
    try {
      window.localStorage.setItem(sectionOrderStorageKey, JSON.stringify(customSectionIds));
    } catch (_error) {
      // Keep the current in-memory selection if browser storage is unavailable.
    }
    render();
  };
  sectionOrderPresetButtons.forEach((button) => {
    button.addEventListener("click", () => {
      controls.order.value = "sections";
      saveSectionOrder(orderPresets[button.dataset.cvOrderPreset]);
    });
  });
  let draggedSectionId = null;
  const clearDraggedSection = () => {
    draggedSectionId = null;
    sectionOrderRows.forEach((row) => row.classList.remove("is-dragging"));
  };
  sectionOrderRows.forEach((row) => {
    const id = row.dataset.cvOrderItem;
    for (const direction of ["up", "down"]) {
      row.querySelector(`[data-cv-move="${direction}"]`).addEventListener("click", () => {
        const ids = orderedSections().map((section) => section.dataset.cvSection);
        const current = ids.indexOf(id);
        const next = current + (direction === "up" ? -1 : 1);
        if (current < 0 || next < 0 || next >= ids.length) return;
        [ids[current], ids[next]] = [ids[next], ids[current]];
        saveSectionOrder(ids);
      });
    }
    row.addEventListener("dragstart", (event) => {
      draggedSectionId = id;
      row.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", id);
    });
    row.addEventListener("dragover", (event) => {
      if (!draggedSectionId || draggedSectionId === id) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    });
    row.addEventListener("drop", (event) => {
      if (!draggedSectionId || draggedSectionId === id) return;
      event.preventDefault();
      const ids = orderedSections().map((section) => section.dataset.cvSection);
      const from = ids.indexOf(draggedSectionId);
      if (from < 0) return clearDraggedSection();
      ids.splice(from, 1);
      const bounds = row.getBoundingClientRect();
      const after = event.clientY > bounds.top + bounds.height / 2;
      ids.splice(ids.indexOf(id) + (after ? 1 : 0), 0, draggedSectionId);
      clearDraggedSection();
      saveSectionOrder(ids);
    });
    row.addEventListener("dragend", clearDraggedSection);
  });
  const europassGroup = (section) =>
    ({
      "Technical Skills": "PERSONAL SKILLS",
      Manuscripts: "ADDITIONAL INFORMATION",
    })[section.dataset.cvTitle] || "";
  const syncSectionOrder = () => {
    sectionContainer.querySelectorAll(":scope > .cv-europass-group-heading").forEach((heading) => heading.remove());
    for (const section of orderedSections()) {
      if (
        root.dataset.cvTemplate === "europass" &&
        controls.order.value === "sections" &&
        toggles.some((toggle) => toggle.dataset.cvSectionToggle === section.dataset.cvSection && toggle.checked)
      ) {
        const group = europassGroup(section);
        if (group) {
          const heading = document.createElement("h2");
          heading.className = "cv-europass-group-heading";
          heading.textContent = group;
          sectionContainer.appendChild(heading);
        }
      }
      sectionContainer.appendChild(section);
    }
  };

  const displayTitle = (section) =>
    section.dataset.cvTitle === "Technical Skills"
      ? "Skills"
      : section.dataset.cvTitle === "Awards"
        ? "Honours and Awards"
        : usesEuropeanLabels()
          ? europassLabels[section.dataset.cvTitle] || section.dataset.cvTitle
          : section.dataset.cvTitle;
  const updateSectionTitles = () => {
    for (const section of sections) {
      const heading = section.querySelector(":scope > h2, :scope > details > summary > span");
      if (heading) heading.textContent = displayTitle(section);
    }
  };

  const included = (section) => {
    const toggle = toggles.find((item) => item.dataset.cvSectionToggle === section.dataset.cvSection);
    return !toggle || toggle.checked;
  };

  // Screen Paper preview uses fixed-height approximate sheets. Printing uses
  // the SAME selected records, paper density and typography, but lets the
  // browser paginate a continuous flow. Never combine measured screen breaks
  // with CSS forced breaks: tiny layout differences created nearly empty
  // physical pages in the owner's November 2026 PDF.
  function renderPagedPreview(forPrinting = false) {
    // Native print receives the entire selection even when the on-screen
    // CV is left in full-width reading mode. Only screen preview is paginated.
    const showing = forPrinting || root.dataset.cvPreview === "paper";
    const screenDensity = root.dataset.cvDensity;
    if (!showing) {
      root.dataset.cvDensity = viewDensity.paper;
      pagedPreview.style.position = "absolute";
      pagedPreview.style.left = "-10000px";
      pagedPreview.style.top = "0";
      pagedPreview.style.width = "var(--cv-paper-width)";
      pagedPreview.style.visibility = "hidden";
      pagedPreview.style.pointerEvents = "none";
    }
    pagedPreview.hidden = false;
    pagedPreview.style.display = "";
    pagedPreview.replaceChildren();

    let pageNumber = 0;
    let overlongBlocks = 0;
    const newPage = () => {
      pageNumber += 1;
      const wrapper = document.createElement("div");
      wrapper.className = "cv-preview-page";
      const label = document.createElement("p");
      label.className = "cv-preview-page-number";
      label.textContent = "Page " + pageNumber + " · " + (controls.paper.value === "letter" ? "US Letter" : "A4");
      const sheet = document.createElement("div");
      sheet.className = "cv-preview-sheet";
      const body = document.createElement("div");
      body.className = "cv-preview-paper-body";
      const content = document.createElement("article");
      content.className = "cv-content";
      body.appendChild(content);
      sheet.appendChild(body);
      wrapper.append(label, sheet);
      pagedPreview.appendChild(wrapper);
      return { body, sheet, content };
    };
    let page = newPage();

    // Clones must not duplicate the IDs of elements in the printable source.
    const cloneForPreview = (node) => {
      const copy = node.cloneNode(true);
      if (copy.hasAttribute("id")) copy.removeAttribute("id");
      copy.removeAttribute("aria-labelledby");
      copy.querySelectorAll("[id], [aria-labelledby]").forEach((child) => {
        child.removeAttribute("id");
        child.removeAttribute("aria-labelledby");
      });
      return copy;
    };

    const intro = sourceDocument.querySelector(".cv-intro");
    if (intro) {
      const heading = cloneForPreview(intro);
      heading.querySelector(".post-description")?.remove();
      page.body.insertBefore(heading, page.content);
    }

    const groups = [];
    if (controls.order.value !== "sections" && !timeline.hidden) {
      groups.push({
        title: "Chronological record",
        tag: "div",
        listClass: "cv-entry-list",
        items: Array.from(timelineItems.children),
      });
    }

    for (const section of orderedSections()) {
      if (section.hidden) continue;
      const originalList = section.querySelector(".cv-entry-list, .cv-compact-grid, .cv-skills, .cv-inline-list");
      if (!originalList) continue;
      const items = Array.from(originalList.children).filter((item) => item.dataset.cvIncluded !== "false");
      if (!items.length) continue;
      groups.push({
        title: displayTitle(section) || "Section",
        groupHeading: root.dataset.cvTemplate === "europass" ? europassGroup(section) : "",
        tag: originalList.tagName.toLowerCase(),
        listClass: originalList.className,
        items,
      });
    }

    const startGroup = (group, continued) => {
      const section = document.createElement("section");
      section.className = "cv-section";
      if (group.groupHeading && !continued) {
        const label = document.createElement("h2");
        label.className = "cv-europass-group-heading";
        label.textContent = group.groupHeading;
        section.appendChild(label);
      }
      const heading = document.createElement("h2");
      heading.textContent = group.title + (continued ? " (continued)" : "");
      const list = document.createElement(group.tag);
      list.className = group.listClass;
      section.append(heading, list);
      page.content.appendChild(section);
      return { section, list };
    };

    // Offscreen and on-screen preview paginate into estimated paper sheets.
    // Native printing emits ONE full-flow container and delegates all physical
    // page breaks to the browser; an entry cannot be stranded between a
    // browser overflow and an extra JavaScript-inserted page break.
    groupLoop: for (const group of groups) {
      let block = startGroup(group, false);
      for (const original of group.items) {
        const entry = cloneForPreview(original);
        block.list.appendChild(entry);
        if (forPrinting || page.body.scrollHeight <= page.body.clientHeight + 2) continue;

        // Do not strand a section heading by itself at a page boundary.
        entry.remove();
        if (!block.list.children.length) block.section.remove();
        page = newPage();
        block = startGroup(group, true);
        block.list.appendChild(entry);
        if (!showing) break groupLoop;

        // An individual record may be longer than one sheet; retain its
        // entire text visibly rather than clipping or silently discarding it.
        if (page.body.scrollHeight > page.body.clientHeight + 2) {
          page.sheet.dataset.cvOverflow = "true";
          overlongBlocks += 1;
        }
      }
    }

    // A one-page selection retains natural whitespace BELOW its contents.
    // Do not add top padding to either the preview sheet or the print source.
    const fitsOneSheet = page.body.scrollHeight <= page.body.clientHeight + 2;
    root.dataset.cvSinglePage = pageNumber === 1 && !overlongBlocks && (!forPrinting || fitsOneSheet) ? "true" : "false";

    // Paper preview and browser print share the same top-aligned layout.
    // In reading mode the measuring sheets must never become visible.
    root.dataset.cvPaginated = showing ? "true" : "false";
    if (!showing) {
      // Cache the numeric offset only; don't retain duplicate, invisible CV
      // entries or active links in the reading-mode DOM.
      pagedPreview.replaceChildren();
      pagedPreview.hidden = true;
      pagedPreview.style.display = "none";
      for (const key of ["position", "left", "top", "width", "visibility", "pointerEvents"]) {
        pagedPreview.style[key] = "";
      }
      root.dataset.cvDensity = screenDensity;
      return;
    }
    previewHelp.textContent =
      pageNumber +
      " approximate " +
      (pageNumber === 1 ? "page" : "pages") +
      " (" +
      (controls.paper.value === "letter" ? "US Letter" : "A4") +
      "). Page breaks can differ in the browser's Print dialog." +
      (overlongBlocks ? " Some long entries may span a printed page." : "");
  }

  // Short Skills is a view filter, never a destructive data edit.
  const skillSection = sourceDocument.querySelector('[data-cv-section="technical-skills"]');
  const skillRows = Array.from(skillSection?.querySelectorAll(".cv-skills > div[data-cv-short-values]") || []).map((row) => ({
    row,
    value: row.querySelector("dd"),
    full: row.querySelector("dd").textContent,
    short: row.dataset.cvShortValues,
  }));
  let shortSkills = false;
  const syncSkillView = () => {
    shortSkillsButton.setAttribute("aria-pressed", String(shortSkills));
    shortSkillsButton.textContent = shortSkills ? "Full skills" : "Short skills";
    let visible = 0;
    for (const item of skillRows) {
      const text = shortSkills ? item.short : item.full;
      item.row.hidden = !text.trim();
      item.row.dataset.cvIncluded = text.trim() ? "true" : "false";
      item.value.textContent = text;
      if (text.trim()) visible += 1;
    }
    const count = skillSection?.querySelector(".cv-details-count");
    if (count) count.textContent = visible + (skillSection.querySelector(".cv-language-skills") ? 1 : 0) + " categories";
  };

  const render = () => {
    syncDescriptionVisibility();
    syncSkillView();
    const order = controls.order.value;
    root.dataset.cvTemplate = controls.template.value;
    syncDateOffset();
    syncSectionOrder();
    renderSectionOrderControls();
    updateSectionTitles();
    root.dataset.cvFont = controls.font.value;
    loadSelectedGoogleFont();
    root.dataset.cvDensity = controls.density.value;
    viewDensity[root.dataset.cvPreview] = controls.density.value;
    root.dataset.cvMarkers = controls.markers.value;
    root.dataset.cvPaper = controls.paper.value;
    root.dataset.cvShowUrls = controls.printUrls.checked ? "true" : "false";
    root.dataset.cvTextSize = controls.size.value;
    for (const toggle of printToggles) {
      root.dataset["cvShow" + toggle.dataset.cvPrintToggle[0].toUpperCase() + toggle.dataset.cvPrintToggle.slice(1)] = toggle.checked
        ? "true"
        : "false";
    }
    const chosenMargin = pageMargins[controls.margin.value] || pageMargins.standard;
    syncContentBoundary();
    root.style.setProperty("--cv-print-margin", chosenMargin);
    entries.forEach((item) => {
      item.element.dataset.cvIncluded = item.included ? "true" : "false";
    });
    entryCount.textContent = "(" + entries.filter((item) => item.included).length + " / " + entries.length + ")";
    const selectedPalette = controls.palette.value;
    controls.accent.disabled = selectedPalette !== "custom";
    const color =
      selectedPalette === "custom"
        ? controls.accent.value
        : paletteColors[selectedPalette] || templateDefaults[controls.template.value] || paletteColors.velvet;
    // Strictly validate hex color; do not interpolate arbitrary strings into CSS.
    root.style.setProperty("--cv-accent", /^#[0-9a-f]{6}$/i.test(color) ? color : paletteColors.velvet);
    pageStyle.textContent = "@page { size: " + (pageSizes[controls.paper.value] || "A4") + "; margin: " + chosenMargin + "; }";

    // Keep undated sections in their authored place after the dynamic timeline.
    sections.forEach((section) => {
      const dated = entries.some((item) => item.section === section);
      const hasChosenEntry = !dated || entries.some((item) => item.section === section && item.included);
      section.hidden = !included(section) || !hasChosenEntry || (order !== "sections" && dated);
    });
    // Hide optional Europass group headers when their section was excluded.
    for (const heading of sectionContainer.querySelectorAll(":scope > .cv-europass-group-heading")) {
      heading.hidden = heading.nextElementSibling?.hidden ?? true;
    }

    if (order === "sections") {
      timeline.hidden = true;
      timelineItems.replaceChildren();
      status.textContent =
        entries.filter((item) => item.included && included(item.section)).length +
        " entries selected across " +
        toggles.filter((toggle) => toggle.checked).length +
        " sections";
      renderPagedPreview();
      return;
    }

    const active = entries
      .filter((item) => included(item.section) && item.included)
      .sort((a, b) => {
        // Unknown dates are always last. Stable section/entry indices break ties.
        if (a.timestamp === null) return b.timestamp === null ? a.sectionIndex - b.sectionIndex || a.index - b.index : 1;
        if (b.timestamp === null) return -1;
        const difference = order === "newest" ? b.timestamp - a.timestamp : a.timestamp - b.timestamp;
        return difference || a.sectionIndex - b.sectionIndex || a.index - b.index;
      });

    const fragment = document.createDocumentFragment();
    active.forEach((item) => {
      const clone = item.element.cloneNode(true);
      // Add the original section label to every dated entry so context is never lost.
      const category = document.createElement("p");
      category.className = "cv-timeline-category";
      category.textContent = displayTitle(item.section);
      clone.prepend(category);
      fragment.appendChild(clone);
    });
    timelineItems.replaceChildren(fragment);
    timeline.hidden = active.length === 0;
    status.textContent = active.length + " selected entries in chronological order";
    renderPagedPreview();
  };

  Object.entries(controls)
    .filter(([key]) => key !== "template" && key !== "shortCv")
    .forEach(([, control]) => control.addEventListener("change", render));
  controls.shortCv.addEventListener("change", () => {
    shortDescriptions = controls.shortCv.checked;
    try {
      if (shortDescriptions) window.localStorage.setItem(shortDescriptionsStorageKey, "true");
      else window.localStorage.removeItem(shortDescriptionsStorageKey);
    } catch (_error) {
      // Short mode remains active for this session when storage is unavailable.
    }
    render();
  });
  controls.template.addEventListener("change", () => {
    // Changing templates must not change section or chronological ordering.
    // STIX Two Text is the explicit default for Academic Europass Minimal;
    // preserve a font the user has already chosen.
    if (controls.template.value === "europass-minimal" && controls.font.value === "site") {
      controls.font.value = "stix-two-text";
    }
    render();
  });
  phoneInput.addEventListener("input", () => {
    syncPhone();
    renderPagedPreview();
  });
  profileInput.addEventListener("input", () => {
    syncProfile();
    persistProfile();
    render();
  });
  const onDegreeDateInput = () => {
    syncGraduationDates();
    persistGraduationDates();
    render();
  };
  graduationInputs.forEach((input) => input.addEventListener("input", onDegreeDateInput));
  graduationStartInputs.forEach((input) => input.addEventListener("input", onDegreeDateInput));
  toggles.forEach((toggle) => toggle.addEventListener("change", render));
  printToggles.forEach((toggle) => toggle.addEventListener("change", render));
  entrySearch.addEventListener("input", () => {
    const query = entrySearch.value.trim().toLocaleLowerCase();
    for (const [item, control] of entryControls) {
      control.row.hidden = !(item.label.toLocaleLowerCase().includes(query) || item.section.dataset.cvTitle.toLocaleLowerCase().includes(query));
    }
    for (const group of entryOptions.querySelectorAll("fieldset")) {
      group.hidden = !Array.from(group.querySelectorAll(".cv-entry-order-item")).some((row) => !row.hidden);
    }
  });
  const setAllEntries = (included) => {
    for (const [item, control] of entryControls) {
      item.included = included;
      control.checkbox.checked = included;
    }
    render();
  };
  allEntriesButton.addEventListener("click", () => setAllEntries(true));
  noEntriesButton.addEventListener("click", () => setAllEntries(false));
  controls.accent.addEventListener("input", render);
  shortSkillsButton.addEventListener("click", () => {
    shortSkills = !shortSkills;
    render();
  });
  previewButton.addEventListener("click", () => {
    setPreview(root.dataset.cvPreview === "paper" ? "reading" : "paper");
    render();
    (root.dataset.cvPreview === "paper" ? pagedPreview : sourceDocument).scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Keep export available while the configuration panel is collapsed.
  const setPanelOpen = (open) => {
    settingsPanel.hidden = !open;
    root.dataset.cvTools = open ? "open" : "closed";
    panelToggle.setAttribute("aria-expanded", String(open));
    panelToggle.setAttribute("aria-label", open ? "Hide CV settings" : "Show CV settings");
    panelToggle.title = open ? "Hide CV settings" : "Show CV settings";
    const chevron = panelToggle.querySelector("i");
    if (chevron) {
      chevron.classList.toggle("fa-chevron-left", !open);
      chevron.classList.toggle("fa-chevron-right", open);
    }
    requestAnimationFrame(() => renderPagedPreview());
  };
  panelToggle.addEventListener("click", () => setPanelOpen(settingsPanel.hidden));
  datePositionToggle.addEventListener("click", () => {
    const open = datePositionPanel.hidden;
    datePositionPanel.hidden = !open;
    datePositionToggle.setAttribute("aria-expanded", String(open));
  });
  dateOffsetInput.addEventListener("input", () => {
    syncDateOffset();
    persistDateOffset();
    render();
  });
  boundaryInput.addEventListener("input", () => {
    syncContentBoundary();
    persistContentBoundary();
    render();
  });

  resetButton.addEventListener("click", () => {
    shortSkills = false;
    shortDescriptions = false;
    controls.shortCv.checked = false;
    describedEntryKeys.clear();
    descriptionControls.forEach((checkbox) => {
      checkbox.checked = false;
    });
    try {
      window.localStorage.removeItem(shortDescriptionsStorageKey);
      window.localStorage.removeItem(describedEntriesStorageKey);
    } catch (_error) {
      /* Storage disabled. */
    }
    controls.order.value = "sections";
    customSectionIds = null;
    for (const [section, state] of entryGroups) {
      state.order = [...state.original];
      syncEntryOrder(section);
    }
    try {
      window.localStorage.removeItem(entryOrderStorageKey);
      window.localStorage.removeItem(sectionOrderStorageKey);
    } catch (_error) {
      /* Storage disabled. */
    }
    phoneInput.value = "";
    syncPhone();
    profileInput.value = profileInput.defaultValue;
    syncProfile();
    try {
      window.localStorage.removeItem(profileStorageKey);
    } catch (_error) {
      /* Storage disabled. */
    }
    graduationInputs.forEach((input) => {
      input.value = input.defaultValue;
    });
    graduationStartInputs.forEach((input) => {
      input.value = input.defaultValue;
    });
    syncGraduationDates();
    try {
      window.localStorage.removeItem(graduationStorageKey);
      window.localStorage.removeItem(graduationStartStorageKey);
    } catch (_error) {
      /* Storage disabled. */
    }
    controls.template.value = "europass-minimal";
    boundaryInput.value = String(defaultContentBoundary);
    dateOffsetInput.value = String(defaultDateOffset);
    datePositionPanel.hidden = true;
    datePositionToggle.setAttribute("aria-expanded", "false");
    try {
      window.localStorage.removeItem(dateOffsetStorageKey);
      window.localStorage.removeItem(contentBoundaryStorageKey);
    } catch (_error) {
      /* Storage disabled. */
    }
    syncDateOffset();
    syncContentBoundary();
    controls.font.value = "site";
    controls.paper.value = "a4";
    viewDensity.reading = "balanced";
    viewDensity.paper = "latex";
    controls.density.value = "balanced";
    controls.markers.value = "dashes";
    controls.palette.value = "default";
    controls.accent.value = "#123b63";
    controls.printUrls.checked = false;
    controls.size.value = "regular";
    controls.margin.value = "latex";
    printToggles.forEach((toggle) => {
      toggle.checked = true;
    });
    for (const [item, control] of entryControls) {
      item.included = true;
      control.checkbox.checked = true;
    }
    entrySearch.value = "";
    entrySearch.dispatchEvent(new Event("input"));
    setPreview("reading");
    // Reset always restores the wide default, even if reset was clicked
    // while a custom paper density was selected.
    viewDensity.reading = "balanced";
    viewDensity.paper = "latex";
    controls.density.value = "balanced";
    toggles.forEach((toggle) => {
      toggle.checked = true;
    });
    render();
  });

  // Keep CV text and hyperlinks selectable. Before native printing, draw
  // SVG graphics into bounded bitmap canvases and swap only those image
  // nodes. Canvas prints as raster with no asynchronous data-URL loading,
  // while the original SVGs are restored after printing. PNG/JPEG/WebP
  // inputs already are raster and are left untouched.
  const printGraphics = new Map();
  const rasterizePrintGraphics = () => {
    // Source CV is hidden in print. Rasterize only graphics on the printable
    // paper pages; otherwise printed SVGs remain untouched and may be heavy.
    pagedPreview.querySelectorAll("img").forEach((img) => {
      const src = img.currentSrc || img.getAttribute("src") || "";
      if (!/\.svg(?:[?#]|$)/i.test(src) || !img.complete || !img.naturalWidth || img.hidden || printGraphics.has(img)) return;
      const box = img.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const scale = Math.min(2, 960 / Math.max(box.width, box.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(box.width * scale));
      canvas.height = Math.max(1, Math.round(box.height * scale));
      canvas.style.width = box.width + "px";
      canvas.style.height = box.height + "px";
      canvas.className = img.className;
      canvas.setAttribute("aria-hidden", "true");
      try {
        const context = canvas.getContext("2d");
        if (!context) return;
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        img.replaceWith(canvas);
        printGraphics.set(img, canvas);
      } catch (_error) {
        // A blocked or invalid SVG remains intact; never omit the logo.
      }
    });
  };
  const restorePrintGraphics = () => {
    printGraphics.forEach((canvas, image) => {
      if (canvas.isConnected) canvas.replaceWith(image);
    });
    printGraphics.clear();
  };

  let previouslyOpen = [];
  let screenDensityBeforePrint = null;
  let printWasPrepared = false;
  const preparePaperPrint = () => {
    if (printWasPrepared) return; // button click also fires beforeprint
    printWasPrepared = true;
    screenDensityBeforePrint = root.dataset.cvDensity;
    previouslyOpen = Array.from(root.querySelectorAll("details.cv-details")).filter((item) => item.open);
    root.querySelectorAll("details.cv-details").forEach((item) => {
      item.open = true;
    });
    root.dataset.cvDensity = viewDensity.paper;
    root.dataset.cvPrinting = "true";

    // Even when the browser has already switched to print media for Ctrl+P,
    // measure the full physical-size A4/Letter preview sheets first.
    root.dataset.cvPrintMeasuring = "true";
    renderPagedPreview(true);
    root.dataset.cvPrintMeasuring = "false";
    rasterizePrintGraphics();
  };
  printButton.addEventListener("click", async () => {
    // Give a just-selected webfont time to settle, but never block printing
    // indefinitely when the external provider is unavailable.
    await Promise.race([pendingFont, new Promise((resolve) => setTimeout(resolve, 2500))]);
    preparePaperPrint();
    window.print();
  });
  window.addEventListener("beforeprint", preparePaperPrint);
  window.addEventListener("afterprint", () => {
    restorePrintGraphics();
    root.dataset.cvPrinting = "false";
    root.dataset.cvDensity = screenDensityBeforePrint ?? controls.density.value;
    root.querySelectorAll("details.cv-details").forEach((item) => {
      item.open = previouslyOpen.includes(item);
    });
    previouslyOpen = [];
    screenDensityBeforePrint = null;
    printWasPrepared = false;
    // Restore the selected view: reading mode remains wide and the
    // paper preview is regenerated with the original SVG marks.
    renderPagedPreview();
  });

  setPanelOpen(false);
  setPreview("reading");
  render();

  // Re-measure after responsive width changes or fonts become available.
  let resizeFrame = 0;
  window.addEventListener("resize", () => {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      renderPagedPreview();
    });
  });
  if (document.fonts?.ready) document.fonts.ready.then(() => renderPagedPreview());
  document.fonts?.addEventListener("loadingdone", () => {
    if (!printWasPrepared) renderPagedPreview();
  });
})();
