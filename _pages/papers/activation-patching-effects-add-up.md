---
layout: portfolio-item
permalink: /papers/activation-patching-effects-add-up.html
portfolio_type: paper
importance: 30
card_kind: Research paper
title: "When Do Activation-Patching Effects Add Up? Evidence from Controlled CNNs"
card_title: "When Do Activation-Patching Effects Add Up? Evidence from Controlled CNNs"
label: Under Review
status: Springer Nature · SN Computer Science
authors: Heriberto Espino-Montelongo
display_date: "Oct 2026"
summary: "This study asks when the effects of joint activation-channel patches can be predicted by summing individual channel changes. In controlled convolutional networks, intervention-size effects can occur even under exact logit additivity; other architectures exhibit substantial departures that can reverse a training-regime contrast."
framing: "The experiments compare retention and release of predefined edge, corner, and ring filters across two synthetic classification tasks, 16 CNN architectures, and a pixel-permuted filter-bank control. Reconstruction first adds individual centered-logit changes and then evaluates the joint output with the original metric, separating metric-induced size dependence from departures from logit additivity."
tags: [mechanistic interpretability, CNNs, activation patching, additivity]
image: /assets/img/portfolio/activation-patching-figure1.avif
image_alt: "Manuscript Figure 1: rendered synthetic shapes, predefined edge and corner filter templates, and the first-layer activation-patching workflow"
detail_image: /assets/img/portfolio/activation-patching-first-page.webp
detail_image_alt: "First page of When Do Activation-Patching Effects Add Up? Evidence from Controlled CNNs"
pdf: /papers/espino_2026_activation-patching-effects-add-up.pdf
secondary_pdf: /papers/espino_2026_activation-patching-supplementary-information.pdf
secondary_pdf_label: Supplementary Information PDF
secondary_image: /assets/img/portfolio/activation-patching-supplement-first-page.avif
github: https://github.com/heri-espino/Activation-Patching-CNN-Reproducibility
contributions:
  - "Demonstrates intervention-size dependence despite numerical logit additivity in a controlled TinyCNN architecture."
  - "Shows an architecture where the additive reconstruction predicts a positive size contrast but the observed contrast is negative (+0.04177 versus −0.13817)."
  - "Uses a spatially permuted filter bank that preserves the Gram matrix and singular values to test how filter arrangement affects intervention contrasts."
  - "Provides 100-block architecture and spatial-control comparisons, paired inferential analyses, and a reproducibility archive."
---

The manuscript is under review at _SN Computer Science_ (Springer Nature).

The <a href="https://doi.org/10.5281/zenodo.23432463" target="_blank" rel="noopener noreferrer">versioned reproducibility archive (Zenodo DOI: 10.5281/zenodo.23432463)</a> contains archived experimental code, protocols, and results for the manuscript's figures and selected numerical checks.

<section class="portfolio-reading-section" id="supplementary-material" aria-labelledby="supplementary-material-title">
  <h2 id="supplementary-material-title">Supplementary Information</h2>
  <p>The supplement documents the 16-model architecture grid, training settings, and additional plots of filter structure and activation-patching scores.</p>
  <p><a href="{{ page.secondary_pdf | relative_url }}">Read the Supplementary Information (PDF, 11 pages)</a></p>
  <figure class="portfolio-supplement-first-page">
    <a href="{{ page.secondary_pdf | relative_url }}" aria-label="Open the Supplementary Information PDF">
      <img src="{{ page.secondary_image | relative_url }}" alt="First page of Supplementary Information for When Do Activation-Patching Effects Add Up?" loading="lazy" width="1240" height="1754">
    </a>
    <figcaption>Supplementary Information, page 1 of 11.</figcaption>
  </figure>
</section>
