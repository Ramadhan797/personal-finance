"""Capture unresized diagnostic viewports and verify the glass over scrolling content."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(browser, url, theme, out):
    width, height = 390, 844
    with browser.new_context(viewport={"width": width, "height": height}, color_scheme=theme) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.get_by_role("heading", name="Diagnostik visual")).to_be_visible()
        expect(page.locator(".diag-safe-top")).to_have_css("height", "44px")
        expect(page.locator(".diag-safe-bottom")).to_have_css("height", "34px")
        expect(page.locator("[data-probe=glass-regular]")).to_have_css("backdrop-filter", "blur(16px) saturate(1.2)")
        expect(page.locator("[data-probe=glass-prominent]")).to_have_css("backdrop-filter", "blur(24px) saturate(1.55)")
        expect(page.locator("[data-probe=glass-solid]")).to_have_css("backdrop-filter", "none")
        assert page.evaluate("async () => (await document.fonts.load('600 19px Inter')).length") == 1
        expect(page.locator(".diag-metrics")).to_contain_text("Inter, Arial, sans-serif · 22px/700")
        cdp = context.new_cdp_session(page)
        cdp.send("DOM.enable")
        cdp.send("CSS.enable")
        root = cdp.send("DOM.getDocument")["root"]["nodeId"]
        node = cdp.send("DOM.querySelector", {
            "nodeId": root, "selector": "[data-probe=simulation-amount]",
        })["nodeId"]
        fonts = cdp.send("CSS.getPlatformFontsForNode", {"nodeId": node})["fonts"]
        assert fonts and all(f["isCustomFont"] and "Inter" in f["familyName"] for f in fonts), fonts
        assert page.evaluate("innerWidth === 390 && innerHeight === 844 && document.documentElement.scrollWidth === 390")
        if out:
            page.screenshot(path=out / f"diagnostik-{theme}.png", animations="disabled")

        # Scroll the patterned feed without moving the overlaid material.
        feed = page.locator(".diag-feed")
        floating = page.locator("[data-probe=glass-regular]")
        box = floating.bounding_box()
        before = floating.screenshot(animations="disabled")
        feed.focus()
        page.keyboard.press("ArrowDown")
        page.wait_for_function("document.querySelector('.diag-feed').scrollTop > 0")
        assert box == floating.bounding_box()
        assert before != floating.screenshot(animations="disabled")
        if out:
            page.screenshot(path=out / f"gulir-{theme}.png", animations="disabled")
            page.locator(".diag-metrics").scroll_into_view_if_needed()
            expect(page.locator(".diag-metrics")).to_be_in_viewport(ratio=1)
            page.screenshot(path=out / f"css-{theme}.png", animations="disabled")

        page.get_by_role("button", name="Blur aktif").click()
        expect(floating).to_have_css("backdrop-filter", "none")
        expect(page.locator(".diag-metrics")).to_contain_text("backdrop-filter: none")
        page.get_by_role("button", name="Blur mati").click()
        cdp.send("Emulation.setEmulatedMedia", {"features": [
            {"name": "prefers-color-scheme", "value": theme},
            {"name": "prefers-reduced-transparency", "value": "reduce"},
        ]})
        expect(floating).to_have_css("backdrop-filter", "none")
        assert not errors, errors
        print(f"{theme}: viewport 390 × 844, bobot font, batas, blur, gulir dan fallback lulus.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3000/showcase/diagnostics/")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as runner, runner.chromium.launch(
        executable_path="/usr/bin/chromium", args=["--no-sandbox"]
    ) as browser:
        for theme in ("light", "dark"):
            exercise(browser, args.url, theme, args.screenshots)
