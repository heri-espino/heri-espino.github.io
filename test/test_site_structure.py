"""Small positive and negative tests for the deployment gate."""
import importlib.util
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("site_structure", Path(__file__).resolve().parents[1] / "scripts/verify-site-structure.py")
validator = importlib.util.module_from_spec(spec)
spec.loader.exec_module(validator)


class SiteStructureTests(unittest.TestCase):
    def test_archive_rules_do_not_depend_on_titles_or_counts(self):
        for label in ("Submitted", "Under Review", "Under Revision"):
            self.assertEqual(validator.expected_section({"title": "A new paper", "label": label}), "submitted-manuscripts")
        self.assertIsNone(validator.expected_section({"label": "Under Review", "hide_from_papers": True}))
        self.assertIsNone(validator.expected_section({"label": "Under Review", "published": False}))
        self.assertEqual(validator.expected_section({"publication_stage": "published"}), "published-technical-articles")
        self.assertEqual(validator.expected_section({"archive_group": "research_notes"}), "working-drafts")

    def test_archive_card_parser(self):
        page = validator.Markup('<section id="working-drafts"><article class="portfolio-card"><a class="portfolio-card-image" href="/papers/new.html">New</a><a href="/papers/new.html">New</a></article></section>')
        self.assertEqual(page.sections["working-drafts"], ["/papers/new.html"])

    def test_pdf_changes_and_missing_outputs_are_detected(self):
        with tempfile.TemporaryDirectory() as temp:
            source, site = Path(temp) / "source", Path(temp) / "site"
            source.mkdir()
            site.mkdir()
            (source / "new paper.pdf").write_bytes(b"%PDF- original")
            (site / "new paper.pdf").write_bytes(b"%PDF- original")
            validator.check_pdf(source, site, "/new%20paper.pdf", "example.com")
            (site / "new paper.pdf").write_bytes(b"%PDF- changed")
            with self.assertRaisesRegex(ValueError, "differs"):
                validator.check_pdf(source, site, "/new%20paper.pdf", "example.com")
            (site / "new paper.pdf").unlink()
            with self.assertRaisesRegex(ValueError, "Missing PDF"):
                validator.check_pdf(source, site, "/new%20paper.pdf", "example.com")

    def test_jsonld_and_cv_markup(self):
        page = validator.Markup('<script type="application/ld+json" id="person">{"name":"New name"}</script><div id="cv-document"><section data-cv-section="new-section"></section></div>')
        self.assertIn("cv-document", page.ids)
        self.assertTrue(page.has_cv_sections)
        self.assertEqual(page.jsonld["person"], '{"name":"New name"}')


if __name__ == "__main__":
    unittest.main()
