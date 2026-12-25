"""Fast, source-driven checks of the actual Jekyll publication artifact."""
import argparse
import hashlib
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import yaml


def require(condition, message):
    if not condition:
        raise ValueError(message)


def front_matter(file):
    text = file.read_text(encoding="utf-8")
    match = re.match(r"^---\s*\n(.*?)\n---\s*(?:\n|$)", text, re.S)
    require(match, f"Missing front matter: {file}")
    data = yaml.safe_load(match[1])
    require(isinstance(data, dict), f"Invalid front matter: {file}")
    return data


def local_path(root, url):
    route = unquote(urlsplit(url).path).lstrip("/")
    require(".." not in Path(route).parts, f"Unsafe local path: {url}")
    return root / (route + "index.html" if not route or route.endswith("/") else route)


class Markup(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.links = set()
        self.sections = {}
        self.section = None
        self.card = False
        self.has_cv_sections = False
        self.jsonld = {}
        self.script = None
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        identifier = attrs.get("id")
        if identifier:
            self.ids.add(identifier)
        if "data-cv-section" in attrs:
            self.has_cv_sections = True
        if tag == "section" and identifier:
            self.section = identifier
            self.sections.setdefault(identifier, [])
        if tag == "article" and "portfolio-card" in attrs.get("class", "").split():
            self.card = True
        if tag == "a" and attrs.get("href"):
            href = attrs["href"]
            self.links.add(href)
            if self.card and self.section and "portfolio-card-image" in attrs.get("class", "").split():
                self.sections[self.section].append(unquote(urlsplit(href).path))
        if tag == "script" and attrs.get("type") == "application/ld+json" and identifier:
            self.script = identifier
            self.jsonld[identifier] = ""

    def handle_data(self, data):
        if self.script:
            self.jsonld[self.script] += data

    def handle_endtag(self, tag):
        if tag == "section":
            self.section = None
        if tag == "article":
            self.card = False
        if tag == "script":
            self.script = None


def html(site, route):
    file = local_path(site, route)
    require(file.is_file() and file.stat().st_size > 0, f"Missing rendered page: {route}")
    return Markup(file.read_text(encoding="utf-8"))


def digest(file):
    with file.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def check_pdf(source, site, url, origin):
    parsed = urlsplit(url)
    if parsed.netloc and parsed.netloc != origin:
        return
    original, generated = local_path(source, url), local_path(site, url)
    for file in (original, generated):
        require(file.is_file(), f"Missing PDF: {file}")
        with file.open("rb") as stream:
            require(stream.read(5) == b"%PDF-", f"Invalid PDF header: {file}")
    require(digest(original) == digest(generated), f"Built PDF differs from source: {url}")


def expected_section(record):
    if record.get("published") is False or record.get("hide_from_papers") is True:
        return None
    if record.get("portfolio_type") == "article" or record.get("publication_stage") == "published":
        return "published-technical-articles"
    if record.get("archive_group") == "research_notes":
        return "working-drafts"
    if record.get("archive_group") == "internal_research":
        return "internal-research-papers"
    if str(record.get("label", "")).lower() in {"under review", "under revision", "submitted"}:
        return "submitted-manuscripts"
    # Academic project papers without an archive group may remain catalog-only.
    return None


def verify_archive(source, site, catalog):
    archive = html(site, "/papers/")
    home = html(site, "/")
    origin = urlsplit(catalog["person"]["url"]).netloc
    known_sections = ["submitted-manuscripts", "published-technical-articles", "working-drafts", "internal-research-papers"]
    for section in known_sections:
        require(section in archive.sections, f"Missing Papers archive section: {section}")
    expected = {section: [] for section in known_sections}
    seen = set()
    catalog_records = {
        unquote(urlsplit(record["url"]).path): record
        for group in ("papers_and_learning_resources", "published_technical_articles")
        for record in catalog[group]
    }
    count = 0
    for file in sorted((source / "_pages").rglob("*.md")):
        text = file.read_text(encoding="utf-8")
        if not re.search(r"^portfolio_type:\s*['\"]?(?:paper|article)['\"]?\s*$", text, re.M):
            continue
        record = front_matter(file)
        for field in ("title", "label", "status", "permalink"):
            require(record.get(field), f"{file}: missing {field}")
        route = record["permalink"]
        require(route not in seen, f"Duplicate permalink: {route}")
        seen.add(route)
        if record.get("published") is False:
            require(not local_path(site, route).exists() and unquote(route) not in catalog_records,
                    f"Unpublished source was rendered or catalogued: {route}")
            continue
        html(site, route)
        item = catalog_records.get(unquote(route))
        require(item is not None, f"Missing catalog record: {route}")
        require(item["title"] == record["title"] and item["status"] == record["label"],
                f"Catalog title/status differs from source: {route}")
        for field in ("pdf", "secondary_pdf"):
            if record.get(field):
                check_pdf(source, site, record[field], origin)
        for field in ("image", "detail_image", "secondary_image"):
            asset = record.get(field)
            if asset and asset.startswith("/"):
                require(local_path(site, asset).is_file(), f"Missing rendered image: {asset}")
        card_route = unquote(urlsplit(record.get("card_url") or route).path)
        section = expected_section(record)
        if section:
            expected[section].append(card_route)
        if record.get("hide_from_papers") is True:
            require(card_route not in {unquote(urlsplit(link).path) for link in archive.links | home.links},
                    f"Unlisted record exposed on Papers or home: {route}")
        count += 1
    require(count > 0, "No paper or article sources found")
    for section, routes in expected.items():
        require(Counter(archive.sections[section]) == Counter(routes),
                f"Archive section {section}: expected {routes}, rendered {archive.sections[section]}")
    print(f"Archive: {count} source records; " + ", ".join(f"{key}={len(value)}" for key, value in expected.items()))


def verify_profile(source, site, catalog):
    home = html(site, "/")
    about = html(site, "/about-me/")
    cv = html(site, "/cv/")
    index = html(site, "/research-index/")
    person = json.loads(home.jsonld["academic-person-jsonld"])
    profile = json.loads(about.jsonld["academic-profile-jsonld"])
    catalog_person = catalog["person"]
    require(person["@type"] == "Person" and profile["@type"] == "ProfilePage", "Invalid profile JSON-LD types")
    require(person["@id"] == profile["mainEntity"]["@id"] == catalog_person["@id"], "Canonical person IDs disagree")
    require(person["name"] == profile["mainEntity"]["name"] == catalog_person["name"], "Canonical names disagree")
    data = yaml.safe_load((source / "_data/cv.yml").read_text(encoding="utf-8"))["cv"]
    sections = data["sections"]
    require(isinstance(sections, dict) and sections, "CV source sections are empty")
    require(json.loads(json.dumps(sections, default=str)) == catalog["public_cv_sections"],
            "Generated catalog CV differs from current CV source")
    expected_education = [{"degree": x["degree"], "institution": x["institution"], "date_display": x["date"]}
                          for x in sections.get("Education", [])]
    require(catalog_person["education"] == expected_education, "Catalog education differs from CV source")
    require("cv-document" in cv.ids and cv.has_cv_sections, "CV document/section markup is missing")
    for group in ("papers_and_learning_resources", "published_technical_articles", "projects", "notes"):
        require(isinstance(catalog[group], list), f"Invalid catalog collection: {group}")
        urls = [item["url"] for item in catalog[group]]
        require(len(urls) == len(set(urls)), f"Duplicate URL in catalog: {group}")
        for url in urls:
            require(local_path(site, url).is_file(), f"Catalog points to missing generated page: {url}")
    require("/about-me/" in index.links, "Research index must link to the public profile")
    llms = (site / "llms.txt").read_text(encoding="utf-8")
    require(catalog_person["name"] in llms and "{{" not in llms and "{%" not in llms, "Invalid rendered llms.txt")
    require("/about-me/" in (site / "sitemap.xml").read_text(encoding="utf-8"), "Profile not in sitemap")
    print("Profile: coherent JSON-LD, CV/catalog data, public routes and discovery files")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--archive", action="store_true")
    modes.add_argument("--profile", action="store_true")
    parser.add_argument("site", nargs="?", default="_site", type=Path)
    args = parser.parse_args()
    source = Path.cwd()
    catalog = json.loads((args.site / "research-catalog.json").read_text(encoding="utf-8"))
    if not args.profile:
        verify_archive(source, args.site, catalog)
    if not args.archive:
        verify_profile(source, args.site, catalog)


if __name__ == "__main__":
    main()
