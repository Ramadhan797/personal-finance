"""Pratinjau R3 dari ekspor web. Mode privat juga memeriksa dua SVG sumber."""
import argparse
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def layout(page, scale, insets):
    scroll = page.get_by_test_id("r3-scroll").filter(visible=True)
    dock = page.get_by_test_id("soft-dock").filter(visible=True)
    fab = page.get_by_test_id("soft-fab").filter(visible=True)
    assert scroll.evaluate("el => el.scrollWidth === el.clientWidth")
    assert fab.bounding_box()["width"] == fab.bounding_box()["height"] == 74
    assert scroll.bounding_box()["y"] == insets
    bottom = scroll.bounding_box()["y"] + scroll.bounding_box()["height"]
    assert abs(bottom - dock.bounding_box()["y"]) < 1
    for button in page.get_by_role("button").all():
        bounds = button.bounding_box()
        assert min(bounds["height"], bounds["width"]) >= 43.5, (scale, button.inner_text(), bounds)


def capture(page, args, page_name, theme, width, height):
    if args.screenshots and (width, height) in ((375, 812), (390, 844)):
        args.screenshots.mkdir(parents=True, exist_ok=True)
        page.evaluate("document.fonts.ready")
        page.screenshot(path=args.screenshots / f"{page_name}-{theme}-{width}.png", animations="disabled")
        if width == 390:
            scroll = page.get_by_test_id("r3-scroll").filter(visible=True)
            full_height = scroll.evaluate("el => Math.ceil(innerHeight + el.scrollHeight - el.clientHeight)")
            page.set_viewport_size({"width": width, "height": full_height})
            expect(page.get_by_test_id("soft-dock").filter(visible=True)).to_be_in_viewport(ratio=1)
            assert scroll.evaluate("el => el.scrollHeight <= el.clientHeight + 1")
            page.screenshot(path=args.screenshots / f"{page_name}-{theme}-{width}-penuh.png", animations="disabled")
            page.set_viewport_size({"width": width, "height": height})


def run(browser, args, theme, width, height):
    with browser.new_context(viewport={"width": width, "height": height}, color_scheme=theme) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(args.url.rstrip("/") + "/r3-home")
        expect(page.get_by_role("heading", name="Beranda")).to_be_visible()
        expect(page.get_by_text("Financuy · Data demonstrasi")).to_be_visible()
        assert page.evaluate("document.fonts.check('14px Jakarta400') && document.fonts.check('22px Jakarta800')")
        if width == 375:
            fonts = context.new_cdp_session(page)
            fonts.send("DOM.enable")
            fonts.send("CSS.enable")
            root = fonts.send("DOM.getDocument")["root"]["nodeId"]
            node = fonts.send("DOM.querySelector", {"nodeId": root, "selector": "[data-testid=r3-money]"})["nodeId"]
            rendered = fonts.send("CSS.getPlatformFontsForNode", {"nodeId": node})["fonts"]
            assert any(f["isCustomFont"] and "Plus Jakarta Sans" in f["familyName"] for f in rendered), rendered
        cards = page.get_by_test_id("r3-wallet")
        expect(cards).to_have_count(2)
        card = cards.first.bounding_box()
        assert card["width"] == 201 and card["height"] == 256
        assert abs(cards.last.bounding_box()["x"] - card["x"] - 225) < 0.1
        if args.private:
            expect(cards.locator("svg[viewBox='0 0 201 256'] path")).to_have_count(2)
            expect(cards.locator("clipPath rect[rx='24']")).to_have_count(2)
            assert page.get_by_role("button", name="Jadwal", exact=True).locator("img").evaluate(
                "el => el.complete && el.naturalWidth === 400"
            )
        else:
            expect(cards.locator("svg[viewBox='0 0 201 256']")).to_have_count(0)
        layout(page, 1, 0)
        if width == 390:
            for metric in page.get_by_test_id("r3-metric").filter(visible=True).all():
                assert metric.bounding_box()["y"] + metric.bounding_box()["height"] <= page.get_by_test_id("soft-dock").filter(visible=True).bounding_box()["y"]
        capture(page, args, "beranda", theme, width, height)
        carousel = page.get_by_test_id("r3-wallets")
        carousel.evaluate("el => { el.scrollLeft = el.scrollWidth; }")
        expect(cards.last).to_be_in_viewport(ratio=0.99)
        assert cards.last.get_by_test_id("r3-money").evaluate("""el => {
          const r = document.createRange();
          r.selectNodeContents(el);
          const bounds = el.closest('[data-testid=r3-wallet]').getBoundingClientRect();
          return [...r.getClientRects()].every(t => t.left >= bounds.left && t.right <= bounds.right);
        }""")
        expect(page.get_by_role("button", name="Pemasukan", exact=True).locator('svg[width="29"]')).to_have_count(1)
        expect(page.get_by_test_id("soft-dock").get_by_role("button", name="Beranda")
               .locator('svg[width="24"]')).to_have_count(1)
        expect(page.get_by_test_id("soft-fab").locator("svg path")).to_have_count(1)
        page.get_by_role("button", name="Statistik", exact=True).click()
        expect(page.get_by_role("heading", name="Statistik")).to_be_visible()
        expect(page.get_by_text("Rp5.054.000", exact=True)).to_have_count(1)
        if width == 375:
            metrics = page.get_by_test_id("r3-metric").filter(visible=True)
            first, second = [metric.bounding_box() for metric in metrics.all()]
            assert abs(first["width"] - 155) <= 0.55 and first["height"] == 88
            assert abs(second["x"] - first["x"] - first["width"] - 17) <= 0.5
        layout(page, 1, 0)
        if width == 390:
            for metric in page.get_by_test_id("r3-metric").filter(visible=True).all():
                assert metric.bounding_box()["y"] + metric.bounding_box()["height"] <= page.get_by_test_id("soft-dock").filter(visible=True).bounding_box()["y"]
        capture(page, args, "statistik", theme, width, height)
        bins = page.get_by_role("group", name="Grafik arus kas per rentang tanggal WIB")
        bins.get_by_role("button").first.press("Enter")
        expect(page.get_by_role("status")).to_contain_text("Tanggal 1–08")
        expect(page.get_by_test_id("r3-breakdown").get_by_text("Rp17.000 · 0,362%")).to_be_visible()
        page.get_by_role("button", name="November", exact=True).click()
        expect(page.get_by_text("−Rp750.000", exact=True)).to_be_visible()
        page.get_by_role("button", name=re.compile("^Filter dompet")).click()
        page.get_by_role("dialog", name="Dompet").get_by_role("button", name="Tabungan").click()
        page.get_by_role("button", name=re.compile("^Filter kategori")).click()
        page.get_by_role("dialog", name="Kategori").get_by_role("button", name="Kesehatan").click()
        expect(page.get_by_text("Belum ada arus kas pada filter ini.")).to_be_visible()
        expect(page.get_by_text("Belum ada pengeluaran.", exact=True)).to_be_visible()
        expect(page.get_by_role("progressbar", name="Dana darurat")).to_have_attribute("aria-valuenow", "37")

        cdp = context.new_cdp_session(page)
        cdp.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "bottom": 34, "left": 0, "right": 0}})
        page.wait_for_function("[...document.querySelectorAll('[data-testid=r3-scroll]')].some(el => el.getBoundingClientRect().top === 59)")
        assert page.get_by_test_id("soft-dock").filter(visible=True).bounding_box()["height"] == 149
        layout(page, 1, 59)
        page.get_by_role("button", name="Beranda", exact=True).click()
        page.get_by_test_id("r3-money").first.evaluate("""node => {
          node.textContent = 'Rp9.007.199.254.740.991';
          for (const text of document.querySelectorAll('[data-testid=r3-frame] [dir=auto]')) {
            const size = getComputedStyle(text);
            text.style.fontSize = parseFloat(size.fontSize) * 1.5 + 'px';
            if (size.lineHeight !== 'normal') text.style.lineHeight = parseFloat(size.lineHeight) * 1.5 + 'px';
          }
        }""")
        assert page.get_by_test_id("r3-money").first.evaluate("""node => {
          const range = document.createRange();
          range.selectNodeContents(node);
          const box = node.getBoundingClientRect();
          return [...range.getClientRects()].every(r => r.left >= box.left - 1 && r.right <= box.right + 1);
        }""")
        assert not errors, errors
        print(f"R3 {'privat' if args.private else 'publik'} {theme} {width}×{height} lulus.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", required=True)
    parser.add_argument("--private", action="store_true")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    with sync_playwright() as runner, runner.chromium.launch(executable_path="/usr/bin/chromium") as browser:
        for theme in ("light", "dark"):
            for width, height in ((375, 812), (390, 844), (320, 844), (430, 844)):
                run(browser, args, theme, width, height)
