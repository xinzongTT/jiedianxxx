from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]


class StaticSiteTests(unittest.TestCase):
    def setUp(self):
        self.index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.app = (ROOT / "assets" / "app.js").read_text(encoding="utf-8")
        self.css = (ROOT / "assets" / "style.css").read_text(encoding="utf-8")

    def test_page_uses_this_repository_script_url(self):
        self.assertIn(
            "https://raw.githubusercontent.com/xinzongTT/jiedianxxx/main/argosbx.sh",
            self.app,
        )

    def test_block_options_include_requested_platforms(self):
        for value in ("yt", "x", "fb", "tg"):
            with self.subTest(value=value):
                self.assertIn(f'value: "{value}"', self.app)
        self.assertIn("Telegram", self.app)

    def test_facebook_option_excludes_instagram_and_whatsapp(self):
        combined = self.index + self.app + self.css
        self.assertNotIn("instagram.com", combined.lower())
        self.assertNotIn("whatsapp.com", combined.lower())

    def test_page_references_local_assets(self):
        self.assertIn('href="assets/style.css"', self.index)
        self.assertIn('src="assets/app.js"', self.index)


if __name__ == "__main__":
    unittest.main()
