from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "argosbx.sh"


class ArgosbxBlockStaticTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = SCRIPT.read_text(encoding="utf-8")

    def test_block_helper_functions_exist(self):
        for name in (
            "agsbx_block_add_domain(){",
            "agsbx_block_add_group(){",
            "agsbx_block_init(){",
        ):
            self.assertIn(name, self.text)

    def test_supported_domain_sets_are_embedded(self):
        expected_domains = (
            "youtube.com",
            "youtu.be",
            "youtube-nocookie.com",
            "googlevideo.com",
            "ytimg.com",
            "ggpht.com",
            "x.com",
            "twitter.com",
            "t.co",
            "twimg.com",
            "facebook.com",
            "fb.com",
            "fbcdn.net",
            "facebook.net",
            "fbsbx.com",
            "messenger.com",
            "telegram.org",
            "telegram.me",
            "t.me",
            "tdesktop.com",
            "telegra.ph",
            "telesco.pe",
        )
        for domain in expected_domains:
            with self.subTest(domain=domain):
                self.assertIn(domain, self.text)

    def test_facebook_set_excludes_instagram_and_whatsapp(self):
        self.assertNotIn("instagram.com", self.text)
        self.assertNotIn("whatsapp.com", self.text)

    def test_xray_block_snippets_are_injected_before_normal_routing(self):
        start = self.text.index("xrsbout(){")
        xray_config = self.text.index(
            'if [ -e "$HOME/agsbx/xr.json" ]; then', start
        )
        xray_outbounds = self.text.index('"outbounds": [', xray_config)
        first_xray_freedom = self.text.index('"protocol": "freedom"', xray_outbounds)
        xray_rules = self.text.index('"rules": [', xray_outbounds)
        first_xray_ip_rule = self.text.index('"ip": [ ${xip} ]', xray_rules)

        self.assertLess(self.text.index("agsbx_block_init", start), xray_config)
        self.assertLess(
            self.text.index("$agsbx_block_xray_outbound", xray_outbounds),
            first_xray_freedom,
        )
        self.assertLess(
            self.text.index("$agsbx_block_xray_rule", xray_rules),
            first_xray_ip_rule,
        )

    def test_sing_box_block_rule_runs_after_sniff_before_resolve(self):
        start = self.text.index("xrsbout(){")
        sb_config = self.text.index('if [ -e "$HOME/agsbx/sb.json" ]; then', start)
        sb_outbounds = self.text.index('"outbounds": [', sb_config)
        first_sb_direct = self.text.index('"type": "direct"', sb_outbounds)
        sniff_rule = self.text.index('"action": "sniff"', sb_outbounds)
        block_rule = self.text.index("$agsbx_block_sb_rule", sniff_rule)
        resolve_rule = self.text.index('"action": "resolve"', sniff_rule)

        self.assertLess(
            self.text.index("$agsbx_block_sb_outbound", sb_outbounds),
            first_sb_direct,
        )
        self.assertLess(sniff_rule, block_rule)
        self.assertLess(block_rule, resolve_rule)

    def test_block_json_targets_are_present(self):
        for snippet in (
            '"protocol": "blackhole"',
            '"type": "block"',
            '"tag": "blocked"',
            '"action": "route"',
            '"outbound": "blocked"',
            '"outboundTag": "blocked"',
        ):
            with self.subTest(snippet=snippet):
                self.assertIn(snippet, self.text)


if __name__ == "__main__":
    unittest.main()
