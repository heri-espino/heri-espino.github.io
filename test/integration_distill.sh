#!/usr/bin/env bash
set -euo pipefail

tmp_dir="$(mktemp -d)"
tmp_override="${tmp_dir}/distill-override.yml"
tmp_site="${tmp_dir}/site"
posts_dir="_posts"
fixture_suffix="${BASHPID}"
distill_slug="distill-integration-${fixture_suffix}"
distill_post="${posts_dir}/2021-05-22-${distill_slug}.md"
created_posts_dir=0

if [[ ! -d "${posts_dir}" ]]; then
  mkdir -p "${posts_dir}"
  created_posts_dir=1
fi

cleanup() {
  rm -f "${distill_post}"
  if [[ "${created_posts_dir}" -eq 1 ]]; then
    rmdir "${posts_dir}" 2>/dev/null || true
  fi
  rm -rf "${tmp_dir}"
}
trap cleanup EXIT

cat >"${distill_post}" <<YAML
---
layout: distill
title: Distill integration fixture
description: Temporary Distill integration fixture
date: 2021-05-22
permalink: /blog/2021/${distill_slug}/
giscus_comments: true
mermaid:
  enabled: true
  zoomable: true
tikzjax: true
authors:
  - name: Integration Test
    affiliations:
      name: CI
---

<d-article>
  <p>Temporary Distill integration fixture.</p>
</d-article>
YAML

cat >"${tmp_override}" <<'YAML'
al_folio:
  features:
    distill:
      enabled: true
  distill:
    allow_remote_loader: false
giscus:
  repo: alshedivat/al-folio
  repo_id: R_kgDOExample
  category: Comments
  category_id: DIC_kwDOExample
YAML

bundle exec jekyll build --config "_config.yml,${tmp_override}" -d "${tmp_site}" >/dev/null

distill_page="${tmp_site}/blog/2021/${distill_slug}/index.html"

if [[ ! -f "${distill_page}" ]]; then
  echo "distill fixture was not generated at ${distill_page}" >&2
  exit 1
fi

require_match() {
  local label="$1"
  local pattern="$2"
  if ! grep -Fq "${pattern}" "${distill_page}"; then
    echo "missing ${label} in ${distill_page}: ${pattern}" >&2
    grep -E 'd-front-matter|distillpub|mermaid|tikzjax|giscus' "${distill_page}" | head -40 >&2 || true
    exit 1
  fi
}

require_match "Distill front matter" "d-front-matter"
require_match "Distill template runtime" "/assets/js/distillpub/template.v2.js"
require_match "Distill transforms runtime" "/assets/js/distillpub/transforms.v2.js"
require_match "Distill overrides runtime" "/assets/js/distillpub/overrides.js"
require_match "Mermaid setup runtime" "/assets/al_charts/js/mermaid-setup.js"
require_match "TikZJax fonts" "https://cdn.jsdelivr.net/npm/@planktimerr/tikzjax@1.0.8/dist/fonts.css"
require_match "TikZJax runtime" "https://cdn.jsdelivr.net/npm/@planktimerr/tikzjax@1.0.8/dist/tikzjax.js"
require_match "Giscus thread" 'id="giscus_thread"'

transforms_runtime="${tmp_site}/assets/js/distillpub/transforms.v2.js"
distill_runtime="$(PATH="$HOME/.rbenv/shims:$PATH" bundle exec ruby -e 'spec = Gem.loaded_specs["al_folio_distill"]; puts(spec ? File.join(spec.full_gem_path, "assets/js/distillpub/transforms.v2.js") : "")')"
if [[ -f "${distill_runtime}" ]]; then
  # Prefer the packaged gem runtime for deterministic parity checks.
  transforms_runtime="${distill_runtime}"
elif [[ ! -f "${transforms_runtime}" ]]; then
  echo "distill transforms runtime missing at ${transforms_runtime} (and not found in installed al_folio_distill gem)" >&2
  exit 1
fi

expected_transforms_hash="70e3f488e23ec379d33a10a60311ec60b570b3b2d5f1823e9159f661c315184e"
actual_transforms_hash="$(ruby -rdigest -e 'print Digest::SHA256.file(ARGV[0]).hexdigest' "${transforms_runtime}")"
if [[ "${actual_transforms_hash}" != "${expected_transforms_hash}" ]]; then
  echo "unexpected distill transforms runtime hash: ${actual_transforms_hash}" >&2
  exit 1
fi

echo "distill integration checks passed"
