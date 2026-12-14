"""Uji showcase mandiri dengan Chromium dan data sintetis."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(browser, url, scheme, width, screenshots):
    with browser.new_context(viewport={"width": width, "height": 844}, color_scheme="light") as ctx:
        ctx.add_init_script("""(() => {
          window.showcaseOpens = [];
          const open = indexedDB.open.bind(indexedDB);
          indexedDB.open = (name, ...args) => {
            window.showcaseOpens.push(name);
            return open(name, ...args);
          };
        })()""")
        page = ctx.new_page()
        errors, failed = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda res: failed.append(res.url) if res.status >= 400 else None)
        url = url.rstrip("/") + "/"
        page.goto(url)
        page.get_by_role("button", name=scheme, exact=True).click()
        expect(page.get_by_role("button", name=scheme, exact=True)).to_have_attribute("aria-pressed", "true")
        expected_scheme = "dark" if scheme == "Gelap" else "light"
        page.wait_for_function("(scheme) => document.documentElement.style.colorScheme === scheme", arg=expected_scheme)
        expect(page.get_by_text("Rp27.349.500", exact=True)).to_have_count(2)
        assert page.evaluate("async () => (await document.fonts.load('600 32px Inter')).length") == 1
        expect(page.locator('[data-finance-glass="frosted"]').first).to_have_css("backdrop-filter", "blur(16px) saturate(1.2)")

        def shot(section):
            if screenshots and width == 390:
                screenshots.mkdir(parents=True, exist_ok=True)
                page.evaluate("document.fonts.ready")
                content = page.get_by_test_id("showcase-scroll").evaluate("e => e.scrollHeight")
                dock = page.get_by_test_id("showcase-navigation").bounding_box()
                page.set_viewport_size({"width": width, "height": int(content + 844 - dock["y"])})
                page.screenshot(path=screenshots / f"{section}-{scheme.lower()}.png", animations="disabled")
                page.set_viewport_size({"width": width, "height": 844})

        shot("ringkasan")
        zero = page.get_by_role("button", name="Sen, Rp0", exact=True)
        expect(zero).to_have_count(2)
        zero.first.focus()
        zero.first.press("Enter")
        expect(zero.last).to_have_attribute("aria-pressed", "true")
        expect(page.get_by_text("Sen · Rp0", exact=True)).to_be_visible()
        page.get_by_role("button", name="Dock contoh Daftar", exact=True).click()
        expect(page.get_by_role("button", name="Dock contoh Daftar", exact=True)).to_have_attribute("aria-pressed", "true")
        assert page.url.rstrip("/") == url.rstrip("/")

        page.get_by_role("tab", name="Kontrol", exact=True).click()
        expect(page.get_by_role("heading", name="Kontrol", exact=True)).to_be_visible()
        assert page.url.rstrip("/") == url + "controls"
        shot("kontrol")
        page.get_by_role("button", name="Prominen", exact=True).last.click()
        expect(page.get_by_text("Tindakan · Prominen", exact=True)).to_be_visible()
        monthly = page.get_by_role("button", name="Bulanan", exact=True)
        monthly.last.click()
        expect(monthly.first).to_have_attribute("aria-pressed", "true")
        expect(page.get_by_text("Terpilih · Bulanan", exact=True)).to_be_visible()

        page.get_by_role("tab", name="Daftar", exact=True).click()
        expect(page.get_by_role("heading", name="Daftar transaksi", exact=True)).to_be_visible()
        page.get_by_role("button", name="Makan siang", exact=True).last.click()
        expect(page.get_by_text("Makan siang · −Rp35.500", exact=True)).to_be_visible()

        page.get_by_role("tab", name="Formulir", exact=True).click()
        expect(page.get_by_role("heading", name="Formulir", exact=True)).to_be_visible()
        fields = page.get_by_role("textbox", name="Catatan", exact=True)
        fields.last.fill("Catatan sintetis")
        expect(fields.first).to_have_value("Catatan sintetis")
        page.get_by_role("button", name="BCA Harian · Pilih dompet", exact=True).last.click()
        page.get_by_role("button", name="Tunai", exact=True).click()
        expect(page.get_by_role("button", name="Tunai · Pilih dompet", exact=True)).to_have_count(2)
        page.get_by_role("button", name="Buka lembar", exact=True).last.click()
        dialog = page.get_by_role("dialog", name="Rincian contoh")
        expect(dialog.get_by_text("Rp35.500", exact=True)).to_be_visible()
        dialog.get_by_role("button", name="Perluas lembar").click()
        expect(dialog.get_by_role("button", name="Perkecil lembar")).to_be_visible()
        dialog.get_by_role("button", name="Tutup lembar").click()
        expect(dialog).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert page.evaluate("window.showcaseOpens.length === 0 && localStorage.length === 0")
        assert not errors and not failed, (errors, failed)
        print(f"Lulus {scheme} {width}px: navigasi, nominal, bahan, kontrol, daftar, formulir, sheet, dan isolasi.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3866/showcase/")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    with sync_playwright() as runner, runner.chromium.launch(
        executable_path="/usr/bin/chromium", args=["--no-sandbox"]
    ) as browser:
        for scheme in ("Terang", "Gelap"):
            for width in (390, 320):
                exercise(browser, args.url, scheme, width, args.screenshots)
