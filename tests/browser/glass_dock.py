"""Uji material dan dock pada empat tujuan utama di Chromium produksi."""
import argparse

from playwright.sync_api import expect, sync_playwright

DESTINATIONS = (("Beranda", "/"), ("Dompet", "/dompet"), ("Statistik", "/statistik"), ("Profil", "/profil"))


def exercise(browser, url, scheme, width):
    context = browser.new_context(
        viewport={"width": width, "height": 844}, reduced_motion="reduce", color_scheme=scheme
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    dock = page.get_by_test_id("primary-navigation").filter(visible=True)
    surface = dock.locator('[data-finance-glass="control"]')

    page.goto(url)
    page.get_by_label("Nama dompet", exact=True).fill("Dompet contoh")
    page.get_by_role("button", name="Mulai mencatat", exact=True).click()
    expect(dock).to_be_visible()
    geometry = None
    for label, route in DESTINATIONS:
        dock.get_by_role("button", name=label, exact=True).click()
        expect(page).to_have_url(url + route)
        expect(dock.get_by_role("button", name=label, exact=True)).to_have_attribute("aria-current", "page")
        expect(surface).to_have_css("backdrop-filter", "blur(16px) saturate(1.2)")
        for control in dock.get_by_role("button").all():
            bounds = control.bounding_box()
            assert bounds["width"] >= 44 and bounds["height"] >= 44, (label, bounds)
            assert 0 <= bounds["x"] and bounds["x"] + bounds["width"] <= width, bounds
            assert bounds["y"] + bounds["height"] <= 832, bounds
        box = dock.bounding_box()
        current = (box["x"], box["width"], box["y"], box["height"])
        if geometry is None:
            geometry = current
        assert geometry == current, (label, geometry, current)

    cdp = context.new_cdp_session(page)
    cdp.send("Emulation.setEmulatedMedia", {"features": [
        {"name": "prefers-color-scheme", "value": scheme},
        {"name": "prefers-reduced-transparency", "value": "reduce"},
    ]})
    assert page.evaluate("matchMedia('(prefers-reduced-transparency: reduce)').matches")
    expect(surface).to_have_css("backdrop-filter", "none")
    solid = "rgb(250, 251, 253)" if scheme == "light" else "rgb(34, 35, 44)"
    expect(surface).to_have_css("background-color", solid)

    page.emulate_media(color_scheme=scheme, forced_colors="active")
    expect(surface).to_have_css("backdrop-filter", "none")
    assert not errors, errors
    context.close()
    print(f"Lulus {scheme} {width}px: empat tujuan, target ≥44, blur, pengurangan transparansi, dan forced colors.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"]) as browser:
            for scheme in ("light", "dark"):
                for width in (320, 390):
                    exercise(browser, args.url, scheme, width)
