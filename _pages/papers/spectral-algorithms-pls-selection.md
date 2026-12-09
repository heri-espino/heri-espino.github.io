---
layout: portfolio-item
permalink: /papers/spectral-algorithms-pls-selection.html
portfolio_type: paper
importance: 36
card_kind: "Submitted manuscript"
title: "Spectral algorithms for smoothness-indexed penalized least-squares selection"
card_title: "Spectral algorithms for smoothness-indexed penalized least-squares selection"
label: Under Review
status: "Elsevier · Computational Statistics & Data Analysis · Under Review"
authors: "Heriberto Espino-Montelongo and Daniela Cortés-Toto"
display_date: "Dec 2026"
summary: "Develops an exact spectral formulation of finite-difference penalized least squares with a fixed, potentially nonzero reference. A rank-normalized smoothness coordinate and one reusable singular value decomposition support exact conditional cross-validation, generalized cross-validation and other selection scores."
framing: "The paper derives analytic CV derivatives and algebraic stationarity conditions, establishes that CV is not generally convex in normalized smoothness, and compares complete-workload complexity with structured banded methods. A selected noisy-sine example illustrates two local minima; the results do not establish universal runtime or forecasting superiority."
tags: ["Penalized least squares", "Spectral decomposition", "Cross-validation", "Smoothness index", "Numerical optimization"]
image: /assets/img/portfolio/csda-spectral-pls-noisy-sine.png
image_alt: "Figure 1: noisy-sine data, competing fits and two local cross-validation minima"
detail_image: /assets/img/portfolio/csda-spectral-pls-noisy-sine.png
detail_image_alt: "Reproducible noisy-sine illustration of the two local CV minima, corresponding to Figure 1"
pdf: /papers/espino_2026_spectral-algorithms-pls-selection.pdf
github: https://github.com/heri-espino/trendestimation
contributions:
  - "Derives shift-free spectral reconstruction for arbitrary finite-difference order and fixed numeric reference."
  - "Normalizes the historical trace-based smoothness index to a bounded, strictly monotone coordinate with exact endpoints."
  - "Obtains residual norms, leverage complements, effective degrees of freedom and exact conditional CV and GCV from retained spectral factors."
  - "Derives analytic CV derivatives, a nonconvexity counterexample and an algebraic characterization of stationary points."
  - "Distinguishes full-workload costs of spectral reuse and banded methods; illustrates broad-grid search and local refinement."
---

**Journal:** *Computational Statistics & Data Analysis* (Elsevier). Under review, as reported by the author; not accepted or published.

**Authors:** Heriberto Espino-Montelongo (first and corresponding author) and Daniela Cortés-Toto.

[Read the author manuscript (PDF, 12 pages)]({{ '/papers/espino_2026_spectral-algorithms-pls-selection.pdf' | relative_url }}) · [Reproducibility files](https://github.com/heri-espino/trendestimation/tree/main/paper/csda-numerical-methods-for-cv-I) · [Implementation commit](https://github.com/heri-espino/trendestimation/commit/f170eb48f80822609ef1ec946e85dfc6e3ae6d42).

The author-supplied PDF is reproduced unchanged. The accompanying illustration corresponds to Figure 1 on page 9: two detected local CV minima at normalized smoothness approximately 0.3214 and 0.9602. This selected realization demonstrates the need for multiple candidate basins, not a general statistical-risk ranking or a certified global optimum. The manuscript establishes exact finite-sample identities and theoretical computational costs, not measured runtime superiority.
