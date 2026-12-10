"""Bilingual user journeys against the real web assets in headless Chromium."""
import functools
import http.server
import os
from pathlib import Path
import threading
import unittest

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


class WebJourneys(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        handler = functools.partial(QuietHandler, directory=ROOT / "web")
        cls.server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.url = f"http://127.0.0.1:{cls.server.server_port}/"
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        self.context = self.browser.new_context(
            locale="en-GB", timezone_id="Europe/Bucharest", viewport={"width": 390, "height": 844},
            has_touch=True, is_mobile=True
        )
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.clock.set_fixed_time("2026-12-10T12:00:00+02:00")
        self.page.goto(self.url)
        expect(self.page.locator("h1")).to_have_text("Today's plan.")

    def tearDown(self):
        self.context.close()
        self.assertEqual(self.errors, [])

    def action(self, name):
        return self.page.locator(f'[data-action="{name}"]:visible')

    def test_log_resume_translate_finish_and_share(self):
        p = self.page
        self.action("start").click()
        expect(self.action("finish")).to_be_disabled()
        p.get_by_label("Exercise", exact=True).select_option(label="One-arm dumbbell row")
        p.get_by_label("Reps", exact=True).fill("8")
        p.get_by_label("Weight (kg, optional)").fill("12.5")
        p.get_by_role("button", name="Add to journal").click()
        expect(p.locator(".entries")).to_contain_text("8 reps · 12.5 kg")
        p.reload()
        p.locator("#language").select_option("ro")
        self.action("start").click()
        expect(p.locator("html")).to_have_attribute("lang", "ro")
        expect(p.locator(".entries")).to_contain_text("Ramat cu gantera")
        expect(p.locator(".entries")).to_contain_text("8 repetări")
        self.action("finish").click()
        expect(p.locator(".lead")).to_have_text("Sesiune încheiată")
        self.action("close").click()
        p.locator("#language").select_option("en")
        self.action("share").click()
        expect(p.locator(".share-card strong")).to_have_text("1")
        p.evaluate("() => { navigator.share = async ({text}) => { window.sentSummary = text }; }")
        self.action("send-share").click()
        self.assertIn("Completed sessions: 1", p.evaluate("window.sentSummary"))
        self.assertNotIn("12.5", p.evaluate("window.sentSummary"))
        self.assertIn("https://roberttraiangeorgescu-web.github.io/SPM/#program", p.evaluate("window.sentSummary"))
        self.action("close").click()
        p.get_by_role("link", name="Journal").click()
        self.action("record").click()
        expect(p.locator(".entries")).to_contain_text("One-arm dumbbell row")

    def test_locale_and_offline_cold_navigation(self):
        p = self.page
        p.locator("#language").select_option("ro")
        expect(p.get_by_role("link", name="La masă")).to_be_visible()
        p.evaluate("navigator.serviceWorker.ready")
        p.wait_for_function("Boolean(navigator.serviceWorker.controller)")
        self.context.set_offline(True)
        p.reload()
        expect(p.locator("html")).to_have_attribute("lang", "ro")
        p.get_by_role("link", name="La masă").click()
        self.action("meal").first.click()
        expect(p.locator("#dialog-title")).to_have_text("Ciorbă de legume")
        self.assertTrue(p.locator(".recipe-photo").evaluate("img => img.complete && img.naturalWidth > 0"))
        self.action("bookmark").click()
        self.action("close").click()
        p.locator("#language").select_option("en")
        p.get_by_role("button", name="Saved", exact=True).click()
        expect(p.locator(".meal-card")).to_have_count(1)
        self.action("meal").click()
        expect(p.locator("#dialog-title")).to_have_text("Vegetable ciorbă")
        expect(p.locator("#sheet-body")).to_contain_text("lovage")
        self.action("bookmark").click()
        self.action("close").click()
        expect(p.locator(".meal-card")).to_have_count(0)

    def test_week_rotation_recovery_and_minutes(self):
        p = self.page
        p.get_by_role("link", name="Plan").click()
        expect(p.locator('[data-day="2026-12-12"]')).to_contain_text("Saturday circuit")
        p.get_by_role("button", name="Next week").click()
        expect(p.locator('[data-day="2026-12-19"]')).to_contain_text("Easy movement")
        p.locator('[data-day="2026-12-19"]').click()
        expect(p.locator("#sheet-body")).to_contain_text("scheduled day")
        expect(p.locator("#sheet-body [data-action=start]")).to_have_count(0)
        self.action("close").click()
        p.get_by_role("button", name="Previous week").click()
        p.locator('[data-day="2026-12-08"]').click()
        self.action("start").click()
        expect(p.get_by_label("Duration (minutes)")).to_be_visible()
        expect(p.locator("#kg-field")).to_be_hidden()
        p.get_by_label("Duration (minutes)").fill("10")
        p.get_by_role("button", name="Add to journal").click()
        expect(p.locator(".entries")).to_contain_text("10 min")
        self.action("finish").click()
        self.action("close").click()
        p.get_by_role("link", name="Today").click()
        self.action("recovery").click()
        p.get_by_text("Moderate", exact=True).click()
        p.get_by_label("Sleep last night").fill("7.5")
        p.get_by_role("button", name="Save check-in").click()
        self.action("minute").click()
        self.action("minute-toggle").click()
        expect(p.locator("#sheet-body")).to_contain_text("Completed for this day")
        self.action("close").click()
        p.get_by_role("link", name="Journal").click()
        expect(p.locator(".stats b")).to_have_text(["1","1","1","1"])
        p.locator('[data-action="record"][data-day="2026-12-10"]').click()
        expect(p.locator("#sheet-body")).to_contain_text("7.5")
        expect(p.locator("#sheet-body")).to_contain_text("Pick a form cue")

    def test_language_detection_layout_and_private_clear(self):
        p = self.page
        romanian = self.browser.new_context(locale="ro-RO",viewport={"width":320,"height":680})
        try:
            rp = romanian.new_page()
            rp.goto(self.url)
            expect(rp.locator("html")).to_have_attribute("lang", "ro")
            for width in [320,390,700,768,900,1366]:
                rp.set_viewport_size({"width":width,"height":800})
                for route in ["azi","program","masa","jurnal"]:
                    rp.evaluate("(r) => location.hash=r",route)
                    expect(rp.locator("nav [aria-current]")).to_have_attribute("href", "#"+route)
                    self.assertTrue(rp.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        finally:
            romanian.close()
        p.evaluate("localStorage.setItem('unrelated','keep')")
        self.action("minute").click()
        self.action("minute-toggle").click()
        self.action("close").click()
        self.action("privacy").click()
        self.action("erase-confirm").click()
        p.get_by_role("button", name="Keep my data").click()
        self.assertEqual(p.evaluate("localStorage.getItem('spm.v1.minute.2026-12-10')"), "true")
        self.action("privacy").click()
        self.action("erase-confirm").click()
        self.action("erase").click()
        self.assertIsNone(p.evaluate("localStorage.getItem('spm.v1.minute.2026-12-10')"))
        self.assertEqual(p.evaluate("localStorage.getItem('unrelated')"), "keep")

    def test_last_session_reference_and_undo(self):
        p = self.page
        p.get_by_role("link", name="Plan").click()
        p.get_by_role("button", name="Previous week").click()
        p.locator('[data-day="2026-12-03"]').click()
        self.action("start").click()
        p.get_by_label("Reps", exact=True).fill("9")
        p.get_by_label("Weight (kg, optional)").fill("25")
        p.get_by_role("button", name="Add to journal").click()
        self.action("finish").click()
        self.action("close").click()
        p.get_by_role("link", name="Today").click()
        self.action("start").click()
        expect(p.locator("#last-entry")).to_contain_text("9 reps · 25 kg")
        p.get_by_label("Reps", exact=True).fill("12")
        p.get_by_role("button", name="Add to journal").click()
        self.action("undo-entry").click()
        expect(self.action("finish")).to_be_disabled()
        expect(p.locator("#last-entry")).to_contain_text("25 kg")

    def test_privacy_policy_is_bilingual_and_available_offline(self):
        p = self.page
        p.locator("#language").select_option("ro")
        p.evaluate("navigator.serviceWorker.ready")
        p.wait_for_function("Boolean(navigator.serviceWorker.controller)")
        self.context.set_offline(True)
        self.action("privacy").click()
        p.get_by_role("link", name="Politica de confidențialitate").click()
        expect(p).to_have_url(self.url+"privacy.html#ro")
        expect(p.locator("#ro h1")).to_have_text("Politica de confidențialitate")
        p.get_by_role("link", name="English").click()
        expect(p.locator("#en h1")).to_have_text("Privacy policy")
        expect(p.locator("#en")).to_contain_text("no Internet permission")
        p.get_by_role("link", name="SPM · Success Per Minute").click()
        expect(p.locator("h1")).to_have_text("Planul de azi.")

    def test_every_recipe_and_exercise_has_both_languages(self):
        result = self.page.evaluate("""() => {
          const missing = Object.values(plans).flatMap(p=>p.exercises).filter(id=>!exerciseNames[id]);
          for(const [id,p] of Object.entries(plans)){
            if(!englishPlans[id] || englishPlans[id].blocks.length!==p.blocks.length)missing.push(id);
          }
          for(const m of meals)if(englishMeals[m.id]?.length!==4||!categoryNames[m.category])missing.push(m.id);
          for(const [key,values] of Object.entries(copy))if(values.length!==2||values.some(v=>!v))missing.push(key);
          return missing;
        }""")
        self.assertEqual(result, [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
