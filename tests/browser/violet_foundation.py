"""Periksa geometri dan font dari ekspor showcase Violet di Chromium."""
import argparse
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def ratio(foreground, background):
    def luminance(css):
        channels = [int(value) / 255 for value in css.removeprefix("rgb(").removesuffix(")").split(",")]
        return sum(
            coefficient * (value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4)
            for coefficient, value in zip((0.2126, 0.7152, 0.0722), channels, strict=True)
        )

    low, high = sorted((luminance(foreground), luminance(background)))
    return (high + 0.05) / (low + 0.05)


def check_layout(page, scroll, dock):
    bounds = scroll.bounding_box()
    navigation = dock.bounding_box()
    assert bounds["y"] + bounds["height"] <= navigation["y"] + 0.1
    fab = page.get_by_test_id("violet-fab").bounding_box()
    assert fab["width"] == fab["height"] == 74
    tabs = dock.get_by_role("button", name=re.compile(r"^(Beranda|Dompet|Statistik|Profil)$")).all()
    previous_end = 0
    for index, tab in enumerate(tabs):
        rect = tab.bounding_box()
        assert rect["width"] >= 44 and rect["height"] >= 44
        assert rect["x"] >= previous_end - 0.2
        previous_end = rect["x"] + rect["width"]
        assert previous_end <= fab["x"] if index < 2 else rect["x"] >= fab["x"] + 74
        assert rect["y"] + rect["height"] <= navigation["y"] + navigation["height"] + 0.1
    assert scroll.evaluate("el => el.clientWidth === el.scrollWidth")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    amounts = page.get_by_test_id("violet-money").evaluate_all("""(nodes) => nodes.map(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const text = range.getBoundingClientRect();
      const box = node.getBoundingClientRect();
      return text.left >= box.left - 1 && text.right <= box.right + 1 &&
        /tabular-nums/.test(getComputedStyle(node).fontVariantNumeric);
    })""")
    assert amounts == [True, True, True], amounts


def exercise(browser, args, width, scheme):
    with browser.new_context(viewport={"width": width, "height": 844}, color_scheme=scheme) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
        page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(args.url.rsplit("/", 1)[0]) else route.abort())
        page.goto(args.url)
        frame = page.get_by_test_id("violet-frame")
        scroll = page.get_by_test_id("violet-scroll")
        dock = page.get_by_test_id("violet-dock")
        expect(frame.get_by_text("Rp27.349.500", exact=True)).to_be_visible()
        expect(page.get_by_test_id("showcase-navigation")).not_to_be_visible()
        check_layout(page, scroll, dock)
        assert page.get_by_test_id("violet-money").first.evaluate("""(node) => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return range.getClientRects().length === 1;
        }""")
        cards = page.get_by_test_id("violet-summary").all()
        right_gaps = [card.evaluate("""(card) => {
          const row = card.querySelector('[data-testid=violet-money]');
          const range = document.createRange();
          range.selectNodeContents(row);
          return card.getBoundingClientRect().right - range.getBoundingClientRect().right;
        }""") for card in cards]
        assert all(abs(value - 14) < 1 for value in right_gaps), right_gaps

        cdp = context.new_cdp_session(page)
        cdp.send("DOM.enable")
        cdp.send("CSS.enable")
        document = cdp.send("DOM.getDocument")["root"]["nodeId"]
        for selector in ("[data-testid=violet-money]", "[data-testid=violet-summary] [data-testid=violet-money]", "[data-testid=violet-dock] [aria-label=Profil] [dir=auto]"):
            node = cdp.send("DOM.querySelector", {"nodeId": document, "selector": selector})["nodeId"]
            fonts = cdp.send("CSS.getPlatformFontsForNode", {"nodeId": node})["fonts"]
            assert any(font["isCustomFont"] and "Lato" in font["familyName"] for font in fonts), fonts
        assert page.get_by_test_id("violet-money").first.evaluate("""(amount) => {
          const measure = value => {
            const span = document.createElement('span');
            const style = getComputedStyle(amount);
            span.style.cssText = 'position:absolute;white-space:nowrap';
            span.style.fontFamily = style.fontFamily;
            span.style.fontSize = style.fontSize;
            span.style.fontVariantNumeric = style.fontVariantNumeric;
            span.textContent = value;
            document.body.append(span);
            const width = span.getBoundingClientRect().width;
            span.remove();
            return width;
          };
          return Math.abs(measure('111111') - measure('888888')) < 0.1;
        }""")
        if width == 390:
            path = page.get_by_test_id("violet-dock-path").bounding_box()
            assert path == {"x": 0, "y": 742, "width": 390, "height": 102}, path
            hero = page.get_by_test_id("violet-organic").bounding_box()
            assert hero["width"] == 338 and abs(hero["height"] - 157.03) < 0.1
            assert cards[0].bounding_box()["width"] == 161 and cards[0].bounding_box()["height"] == 88
            if args.screenshots:
                args.screenshots.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=args.screenshots / f"violet-{scheme}.png")

        page.get_by_role("button", name="Uji kontras").press("Enter")
        expect(page.get_by_text("Kandidat kontras · belum disetujui")).to_be_visible()
        colors = frame.evaluate("""el => {
          const text = (value) => [...el.querySelectorAll('[dir=auto]')].find(n => n.textContent === value);
          const color = (n) => getComputedStyle(n).color;
          const background = (n) => getComputedStyle(n).backgroundColor;
          const action = el.querySelector('[aria-label=Pemasukan] [dir=auto]:last-child');
          const summary = el.querySelector('[data-testid=violet-summary]');
          const search = text('Cari transaksi');
          return [color(action), color(text('Financuy')), background(el.parentElement), color(summary.firstElementChild),
            background(summary), color(search), background(search.parentElement), background(text('Seri pengeluaran').previousElementSibling),
            color(text('Total saldo'))];
        }""")
        action, greeting, canvas, metric, panel, hint, field, bar, balance_label = colors
        assert ratio(action, "rgb(217,116,187)") >= 4.5
        if scheme == "light":
            assert ratio(greeting, canvas) >= 4.5
            assert ratio(metric, panel) >= 4.5 and ratio(hint, field) >= 4.5
            assert ratio(bar, canvas) >= 3
            assert ratio(balance_label, "rgb(54,36,119)") >= 4.5
        dock.get_by_role("button", name="Dompet", exact=True).press("Enter")
        expect(dock.get_by_role("button", name="Dompet", exact=True)).to_have_attribute("aria-pressed", "true")
        page.get_by_test_id("violet-fab").click()
        expect(page.get_by_test_id("violet-feedback")).to_have_text("Tambah transaksi dipilih dalam contoh.")
        page.get_by_role("button", name="Tema gelap" if scheme == "light" else "Tema terang").click()
        expect(page.get_by_role("button", name="Tema terang" if scheme == "light" else "Tema gelap")).to_be_visible()

        page.goto(args.url + "?teks=besar&nominal=panjang")
        expect(page.get_by_test_id("violet-money").first).to_have_text("Rp9.007.199.254.740.991")
        frame.evaluate("""el => {
          for (const n of el.querySelectorAll('[dir=auto]')) {
            n.style.fontSize = parseFloat(getComputedStyle(n).fontSize) * 1.5 + 'px';
          }
        }""")
        cdp = context.new_cdp_session(page)
        cdp.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 44, "bottom": 34, "left": 0, "right": 0}})
        page.wait_for_function("getComputedStyle(document.querySelector('[data-violet-safe=frame]')).paddingTop === '44px'")
        assert scroll.bounding_box()["y"] == 44
        rect = dock.bounding_box()
        assert rect["y"] + rect["height"] == 832
        check_layout(page, scroll, dock)
        page.get_by_text("Seri pengeluaran").scroll_into_view_if_needed()
        expect(page.get_by_text("Seri pengeluaran")).to_be_in_viewport()
        assert not errors, errors
        print(f"Lulus {scheme} {width} × 844 · font, geometri, kontras, teks 150%, safe area dan interaksi.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3867/showcase/violet-foundation")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    with sync_playwright() as runner, runner.chromium.launch(executable_path="/usr/bin/chromium") as browser:
        for scheme in ("light", "dark"):
            for width in (320, 390, 430):
                exercise(browser, args, width, scheme)
