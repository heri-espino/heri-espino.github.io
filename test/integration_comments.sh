#!/usr/bin/env bash
set -euo pipefail

tmp_dir="$(mktemp -d)"
tmp_override="${tmp_dir}/comments-test-override.yml"
tmp_site="${tmp_dir}/site"
posts_dir="_posts"
fixture_suffix="${BASHPID}"
giscus_slug="giscus-comments-integration-${fixture_suffix}"
disqus_slug="disqus-comments-integration-${fixture_suffix}"
giscus_post="${posts_dir}/2026-12-09-${giscus_slug}.md"
disqus_post="${posts_dir}/2015-10-20-${disqus_slug}.md"
created_posts_dir=0

if [[ ! -d "${posts_dir}" ]]; then
  mkdir -p "${posts_dir}"
  created_posts_dir=1
fi

cleanup() {
  rm -f "${giscus_post}" "${disqus_post}"
  if [[ "${created_posts_dir}" -eq 1 ]]; then
    rmdir "${posts_dir}" 2>/dev/null || true
  fi
  rm -rf "${tmp_dir}"
}
trap cleanup EXIT

cat >"${giscus_post}" <<YAML
---
layout: post
title: Giscus comments integration fixture
date: 2026-12-09 11:59:00-0600
description: Temporary Giscus integration fixture
giscus_comments: true
related_posts: false
permalink: /blog/2026/${giscus_slug}/
---

Temporary Giscus integration fixture.
YAML

cat >"${disqus_post}" <<YAML
---
layout: post
title: Disqus comments integration fixture
date: 2015-10-20 11:59:00-0600
description: Temporary Disqus integration fixture
disqus_comments: true
related_posts: false
permalink: /blog/2015/${disqus_slug}/
---

Temporary Disqus integration fixture.
YAML

cat >"${tmp_override}" <<'YAML'
giscus:
  repo: alshedivat/al-folio
  repo_id: R_kgDOExample
  category: Comments
  category_id: DIC_kwDOExample
disqus_shortname: al-folio
YAML

bundle exec jekyll build --config "_config.yml,${tmp_override}" -d "${tmp_site}" >/dev/null

giscus_page="${tmp_site}/blog/2026/${giscus_slug}/index.html"
disqus_page="${tmp_site}/blog/2015/${disqus_slug}/index.html"

if [[ ! -f "${giscus_page}" ]]; then
  echo "Giscus integration fixture was not generated: ${giscus_page}" >&2
  exit 1
fi
if [[ ! -f "${disqus_page}" ]]; then
  echo "Disqus integration fixture was not generated: ${disqus_page}" >&2
  exit 1
fi

grep -q 'https://giscus.app/client.js' "${giscus_page}"
if grep -q 'giscus comments misconfigured' "${giscus_page}"; then
  echo "unexpected giscus misconfiguration warning in ${giscus_page}" >&2
  exit 1
fi

grep -q 'id="disqus_thread"' "${disqus_page}"
grep -q '.disqus.com/embed.js' "${disqus_page}"

echo "comments integration checks passed"
