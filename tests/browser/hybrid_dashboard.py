"""Uji dashboard Financuy di Chromium."""
import argparse
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright


ACTIVITY_AMOUNTS = re.compile(r"^[+−]Rp(?:48\.000|32\.000|18\.500\.000|186\.000|415\.000|67\.000)$")


def exercise(browser, url, scheme, width, screenshots):
    with browser.new_context(viewport={"width": width, "height": 844}, color_scheme=scheme) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda res: errors.append(res.url) if res.status >= 400 else None)
        page.add_init_script("""(() => {
            window.openedDatabases = [];
            const open = indexedDB.open.bind(indexedDB);
            indexedDB.open = (name, ...args) => {
                window.openedDatabases.push(name);
                return open(name, ...args);
            };
        })()""")

        page.goto(url)
        dashboard = page.get_by_test_id("hybrid-dashboard")
        scroll = page.get_by_test_id("hybrid-scroll")
        dock = page.get_by_test_id("hybrid-dock")
        toolbar = page.get_by_test_id("hybrid-toolbar")
        expect(dashboard.get_by_role("heading", name="Ringkasan")).to_be_visible()
        expect(page.get_by_test_id("showcase-navigation")).not_to_be_visible()
        assert page.evaluate("async () => (await document.fonts.load('600 39px Inter')).length") == 1
        page.wait_for_function("(scheme) => document.documentElement.style.colorScheme === scheme", arg=scheme)

        def shot(name):
            if screenshots and width == 390:
                screenshots.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=screenshots / f"{name}-{scheme}.png", animations="disabled")

        def check_layout():
            frame = scroll.bounding_box()
            navigation = dock.bounding_box()
            assert frame["y"] + frame["height"] <= navigation["y"]
            assert navigation["y"] + navigation["height"] <= 844
            assert scroll.evaluate("el => el.scrollWidth === el.clientWidth")
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
            for control in toolbar.get_by_role("button").all():
                bounds = control.bounding_box()
                assert bounds["width"] >= 44 and bounds["height"] >= 44, bounds
            invalid = dashboard.get_by_test_id("hybrid-money").evaluate_all("""(nodes) => nodes
                .filter((node) => {
                    const range = document.createRange();
                    range.selectNodeContents(node);
                    const glyphs = range.getBoundingClientRect();
                    const bounds = node.getBoundingClientRect();
                    return glyphs.left < bounds.left - 1 || glyphs.right > bounds.right + 1
                        || glyphs.right > innerWidth || glyphs.left < 0
                        || getComputedStyle(node).fontVariantNumeric !== 'tabular-nums';
                }).map((node) => node.textContent)""")
            assert not invalid, invalid

        check_layout()
        shot("ringkasan")
        page.get_by_role("button", name="Ke Aktivitas", exact=True).click()
        last_value = dashboard.get_by_text("−Rp67.000", exact=True)
        expect(last_value).to_be_in_viewport()
        assert last_value.bounding_box()["y"] + last_value.bounding_box()["height"] <= dock.bounding_box()["y"]
        amounts = dashboard.get_by_text(ACTIVITY_AMOUNTS, exact=True).all()
        assert len(amounts) == 6
        assert max(amount.bounding_box()["x"] + amount.bounding_box()["width"] for amount in amounts)             - min(amount.bounding_box()["x"] + amount.bounding_box()["width"] for amount in amounts) < 1
        shot("aktivitas")

        page.get_by_role("button", name="Ke Ringkasan", exact=True).click()
        assert scroll.evaluate("el => el.scrollTop") == 0
        toggle = dashboard.get_by_role("button", name="Sembunyikan saldo total")
        balance = dashboard.get_by_text("Rp27.349.500", exact=True)
        expect(balance).to_be_visible()
        toggle.click()
        expect(balance).to_have_count(0)
        dashboard.get_by_role("button", name="Tampilkan saldo total").click()
        expect(balance).to_be_visible()

        page.get_by_role("button", name="Ke Tren", exact=True).click()
        monday = dashboard.get_by_role("button", name="Senin, 7 Des, Rp164.000")
        monday.press("Enter")
        expect(monday).to_have_attribute("aria-pressed", "true")
        expect(dashboard.get_by_text("Rp164.000", exact=True)).to_be_visible()
        page.get_by_role("button", name="Ke Dompet", exact=True).click()
        expect(dashboard.get_by_text("Rp21.850.000", exact=True)).to_be_in_viewport()

        theme_action = "Gunakan tema terang" if scheme == "dark" else "Gunakan tema gelap"
        dashboard.get_by_role("button", name=theme_action).click()
        opposite = "light" if scheme == "dark" else "dark"
        page.wait_for_function("(scheme) => document.documentElement.style.colorScheme === scheme", arg=opposite)

        page.get_by_role("button", name="Ke Ringkasan", exact=True).click()
        cdp = context.new_cdp_session(page)
        cdp.send("Emulation.setSafeAreaInsetsOverride", {
            "insets": {"top": 44, "bottom": 34, "left": 24, "right": 26},
        })
        page.wait_for_function("""() => getComputedStyle(
            document.querySelector('[data-hybrid-insets=top]')
        ).paddingTop === '44px'""")
        assert scroll.bounding_box()["y"] == 44
        assert toolbar.bounding_box()["y"] == 56
        assert dock.bounding_box()["x"] == 24
        assert dock.bounding_box()["y"] + dock.bounding_box()["height"] == 810
        check_layout()

        dashboard.get_by_role("button", name="Kembali ke showcase komponen").click()
        launcher = page.get_by_role("link", name="Financuy — Hybrid Premium Fintech")
        expect(launcher).to_be_visible()
        launcher.click()
        expect(dashboard.get_by_role("heading", name="Ringkasan")).to_be_visible()
        assert page.url.rstrip("/") == url.rstrip("/")
        assert page.evaluate("window.openedDatabases.length === 0 && localStorage.length === 0")
        assert not errors, errors
        print(f"Lulus {scheme} {width} × 844: kontrol, nominal, layout, safe area, rute dan isolasi.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3866/showcase/hybrid-premium")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    with sync_playwright() as runner, runner.chromium.launch(executable_path="/usr/bin/chromium") as browser:
        for color in ("light", "dark"):
            for viewport in (390, 320):
                exercise(browser, args.url, color, viewport, args.screenshots)
