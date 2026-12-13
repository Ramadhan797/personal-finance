"""Verifikasi fallback bilah Beranda pada Chromium produksi 390 × 844."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(browser, url, screenshot):
    context = browser.new_context(
        viewport={"width": 390, "height": 844}, reduced_motion="reduce", color_scheme="light"
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def button(label):
        return page.get_by_role("button", name=label, exact=True).filter(visible=True)

    page.goto(url)
    page.get_by_label("Nama dompet", exact=True).fill("Dompet contoh")
    page.get_by_label("Saldo awal (Rp)", exact=True).fill("2500000")
    button("Mulai mencatat").click()
    expect(button("Beranda")).to_have_attribute("aria-current", "page")

    for label in ("Beranda", "Dompet", "Statistik", "Profil"):
        control = button(label)
        expect(control).to_be_visible()
        bounds = control.bounding_box()
        assert bounds["width"] >= 44 and bounds["height"] >= 44, (label, bounds)
        assert 0 <= bounds["x"] and bounds["x"] + bounds["width"] <= 390, bounds
        assert bounds["y"] + bounds["height"] <= 832, bounds
        appearance = control.evaluate("""element => {
            const surface = getComputedStyle(element.parentElement);
            return [surface.backgroundColor, surface.backdropFilter];
        }""")
        assert appearance == ["rgb(255, 255, 255)", "none"], appearance

    for label, route in (("Dompet", "/dompet"), ("Statistik", "/statistik"), ("Profil", "/profil")):
        button(label).click()
        expect(page).to_have_url(url + route)
        button("Kembali").click()
        expect(page).to_have_url(url + "/")
        expect(button("Beranda")).to_be_visible()

    assert not errors, errors
    if screenshot:
        page.evaluate("document.fonts.ready")
        screenshot.parent.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=screenshot, animations="disabled")
    context.close()
    print("Lulus: fallback solid, target ≥44, batas bawah, status terpilih dan tiga rute.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--screenshot", type=Path)
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
        try:
            exercise(browser, args.url, args.screenshot)
        finally:
            browser.close()
