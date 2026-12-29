---
layout: portfolio-item
permalink: /papers/spectral-algorithms-pls-selection.html
portfolio_type: paper
importance: 36
card_kind: "Submitted manuscript"
title: "Spectral Methods for Smoothing Parameter Selection in Finite-Difference Penalized Least Squares"
card_title: "Spectral Methods for Smoothing Parameter Selection in Finite-Difference Penalized Least Squares"
label: Under Review
status: "Elsevier · Computational Statistics & Data Analysis · Under Review"
authors: "Heriberto Espino-Montelongo and Daniela Cortés-Toto"
display_date: "Dec 2026"
summary: "Uses the singular value decomposition of the finite-difference operator to evaluate smoothing-parameter criteria for equally spaced observations. The paper derives leverage and trace corrections when the reference is estimated from the same data and gives explicit inversion bounds for a normalized smoothness coordinate."
framing: "An exact five-observation example proves that ordinary leave-one-out cross-validation can have two strict local minima. A simulation benchmark compares five implementations over 19,530 fixed-grid searches across difference orders one through three. All 15,624 paired comparisons recovered the two-sided SVD grid minimizer."
tags: ["Penalized least squares", "Spectral decomposition", "Cross-validation", "Smoothness index", "Numerical optimization"]
image: /assets/img/portfolio/pdf-page-shots/spectral-methods-pls-figure-1.avif
image_alt: "Competing trend fits for simulated data and a cross-validation curve with two local minima"
detail_image: /assets/img/portfolio/pdf-page-shots/spectral-methods-pls-first-page.avif
detail_image_alt: "First page of Spectral Methods for Smoothing Parameter Selection in Finite-Difference Penalized Least Squares"
pdf: /papers/spectral-methods-smoothing-parameter-selection.pdf
secondary_pdf: /papers/spectral-methods-smoothing-parameter-selection-supplement.pdf
secondary_pdf_label: Supplementary Material PDF
secondary_image: /assets/img/portfolio/pdf-page-shots/spectral-methods-pls-supplement-first-page.avif
resource_url: https://doi.org/10.5281/zenodo.25735199
resource_label: Zenodo Reproducibility Package
github: https://github.com/heri-espino/spectral-pls-reproducibility/releases/tag/v1.0.1
contributions:
  - "Derives shift-free spectral reconstruction for arbitrary finite-difference order, including corrections when the reference is estimated from observed differences."
  - "Gives explicit inversion bounds for normalized smoothness and shows this reparameterization preserves local extrema."
  - "Proves that leave-one-out cross-validation can fail to be quasiconvex and that residual-based BIC diverges near interpolation."
  - "Benchmarks two spectral SVD implementations, Gram eigendecomposition, banded Cholesky with selected inversion, and explicit dense inversion."
---

The manuscript and its supplementary material are **Under Review** at _Computational Statistics & Data Analysis_ (Elsevier).

Heriberto Espino-Montelongo is first and corresponding author.

<section class="portfolio-reading-section" id="supplementary-material" aria-labelledby="supplementary-material-title">
  <h2 id="supplementary-material-title">Supplementary Material</h2>
  <p>The supplement gives deletion-score derivations, exact certificates for the cross-validation examples, and additional benchmark results.</p>
  <p><a href="{{ page.secondary_pdf | relative_url }}">Read the Supplementary Material (PDF, 12 pages)</a></p>
  <figure class="portfolio-supplement-first-page">
    <a href="{{ page.secondary_pdf | relative_url }}" aria-label="Open the Supplementary Material PDF">
      <img src="{{ page.secondary_image | relative_url }}" alt="First page of the Spectral Methods for Smoothing Parameter Selection supplement" loading="lazy" width="1240" height="1754">
    </a>
    <figcaption>Supplementary Material, page 1 of 12.</figcaption>
  </figure>
</section>
