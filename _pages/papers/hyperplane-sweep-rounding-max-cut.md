---
layout: portfolio-item
permalink: /papers/hyperplane-sweep-rounding-max-cut.html
portfolio_type: paper
archive_group: working_manuscripts
importance: 37
card_kind: "Working manuscript"
title: "Hyperplane sweep rounding for the maximum cut problem"
card_title: "Hyperplane sweep rounding for the maximum cut problem"
label: "Working Manuscript"
status: "Working manuscript · Submission status not confirmed"
display_date: "Dec 2026"
summary: "Develops objective-aware hyperplane rounding on fixed Max-Cut semidefinite embeddings. An exact event-driven search over a great semicircle is combined with random, centroid-guided, and synchronous parallel direction selection."
framing: "Paired experiments compare six rounding methods on all 71 G-set graphs with 30 starts per graph. Parallel batch widths 32 and 96 attain graph-equal mean terminal reference quality of 95.825% and 95.952%, respectively, under different direction budgets. Reference quality is not a certified approximation ratio; larger-network and equal-time validation remain pending."
tags: ["Max-Cut", "Semidefinite programming", "Hyperplane rounding", "Combinatorial optimization", "Parallel search"]
image: /assets/img/portfolio/maxcut-six-evaluations-mean.png
image_alt: "Figure 1: mean reference quality versus completed directions or Lloyd assignments for six methods"
detail_image: /assets/img/portfolio/maxcut-six-evaluations-mean.png
detail_image_alt: "Figure 1: linear and logarithmic convergence profiles with paired graph-bootstrap intervals"
pdf: /papers/hyperplane-sweep-rounding-max-cut.pdf
github: https://github.com/heri-espino/maxkcut/tree/a331a3a1713723b7c408d1d15bbaa09675dc09ef/papers/applied-soft-computing
contributions:
  - "Derives an exact open-interval arc sweep with signed incremental flip gains in O(nd + m + n log n) arithmetic operations."
  - "Establishes monotonic ascent, conditional improvement probabilities, directional stationarity within the hyperplane-realizable family, and idealized parallel work bounds."
  - "Derives a shifted Goemans–Williamson guarantee under explicit signed-weight SDP optimality and incumbent-retention assumptions."
  - "Evaluates six rounding methods in 12,780 paired G-set trajectories, distinguishing search quality from resource use."
---

**Document type:** Working research manuscript, December 2026. Submission and review status have not been confirmed; no acceptance or publication is claimed.

The author-supplied blinded PDF retains all 20 numbered article pages. The separate highlights page has been omitted, with the anonymous byline retained.

[Read the manuscript (PDF, 20 pages)]({{ '/papers/hyperplane-sweep-rounding-max-cut.pdf' | relative_url }}) · [Reproducibility files](https://github.com/heri-espino/maxkcut/tree/a331a3a1713723b7c408d1d15bbaa09675dc09ef/papers/applied-soft-computing).

The convergence figure is the original Figure 1 from the matching research repository snapshot. The exact source PDF is identified by Git blob `3b055bc2fe9db2c5bf0df581428900ffb9e79da7`.
