"""Verifikasi Beranda Violet dan rekam empat perbandingan dari ekspor web."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from violet_foundation import ratio


def near(box, reference, tolerance=2):
    for key, value in reference.items():
        assert abs(box[key] - value) <= tolerance, (key, box, reference)


def amount_bounds(frame):
    results = frame.locator('[data-testid=violet-home-balance], [data-testid=violet-money]').evaluate_all(
        """nodes => nodes.map(node => {
          const range = document.createRange();
          range.selectNodeContents(node);
          const text = range.getBoundingClientRect();
          const box = node.getBoundingClientRect();
          return text.left >= box.left - 1 && text.right <= box.right + 1 &&
            /tabular-nums/.test(getComputedStyle(node).fontVariantNumeric);
        })"""
    )
    assert results == [True] * 3, results


def capture(page, output, scheme, treatment):
    if output:
        output.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=output / f"violet-home-{scheme}-{treatment}.png")


def exercise(browser, args, width, scheme):
    with browser.new_context(viewport={"width": width, "height": 844}, color_scheme=scheme) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda res: errors.append(res.url) if res.status >= 400 else None)
        page.goto(args.url)
        frame = page.get_by_test_id("violet-home")
        scroll = frame.get_by_test_id("violet-home-scroll")
        balance = frame.get_by_test_id("violet-home-balance")
        carousel = frame.get_by_test_id("violet-home-carousel")
        summaries = frame.get_by_test_id("violet-summary")
        dock = frame.get_by_test_id("violet-dock")
        fab = frame.get_by_test_id("violet-fab")
        hello = frame.get_by_text("Halo, Rama", exact=True)
        expect(balance).to_have_text("Rp27.349.500")
        expect(frame.get_by_role("heading", name="Selamat datang!")).to_be_visible()
        expect(frame.get_by_text("Placeholder ilustrasi", exact=False)).to_have_count(0)
        expect(frame.get_by_role("button", name="Uji kontras")).to_have_count(0)
        expect(frame.get_by_role("button", name="Tema gelap")).to_have_count(0)
        expect(summaries.get_by_test_id("violet-money")).to_have_text(["Rp22.700.000", "Rp9.115.500"])
        expect(frame.get_by_role("img", name="Tren pemasukan, tujuh interval Desember", exact=False)).to_have_count(1)

        assert scroll.evaluate("el => el.scrollWidth === el.clientWidth")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        for name in ("Notifikasi", "Sembunyikan saldo", "Detail arus kas", "Tambah transaksi dari kartu saldo"):
            control = frame.get_by_role("button", name=name, exact=True)
            box = control.bounding_box()
            assert box["width"] >= 44 and box["height"] >= 44, (name, box)
        assert fab.bounding_box()["width"] == fab.bounding_box()["height"] == 74
        amount_bounds(frame)
        for card in summaries.all():
            assert card.get_by_test_id("violet-money").evaluate("""node => {
              const r = document.createRange();
              r.selectNodeContents(node);
              return r.getClientRects().length === 1 &&
                Math.abs(r.getBoundingClientRect().left - node.getBoundingClientRect().left) < 1;
            }""")
        if width == 390:
            font_cdp = context.new_cdp_session(page)
            font_cdp.send("DOM.enable")
            font_cdp.send("CSS.enable")
            root_id = font_cdp.send("DOM.getDocument")["root"]["nodeId"]
            for selector in ("[data-testid=violet-home-balance]", "[data-testid=violet-summary] [data-testid=violet-money]"):
                text_id = font_cdp.send("DOM.querySelector", {"nodeId": root_id, "selector": selector})["nodeId"]
                fonts = font_cdp.send("CSS.getPlatformFontsForNode", {"nodeId": text_id})["fonts"]
                assert any(font["isCustomFont"] and "Lato" in font["familyName"] for font in fonts), fonts
            near(frame.get_by_test_id("violet-organic").bounding_box(), {"x": 26, "y": 168.74, "width": 338, "height": 157.03})
            near(frame.get_by_test_id("violet-hero-artwork").bounding_box(),
                 {"x": 244.51, "y": 142.71, "width": 129.3, "height": 189.79})
            near(summaries.first.bounding_box(), {"x": 26, "y": 638, "width": 161, "height": 88})
            near(fab.bounding_box(), {"x": 158, "y": 707, "width": 74, "height": 74}, 0.1)
            near(frame.get_by_test_id("violet-dock-path").bounding_box(),
                 {"x": 0, "y": 742, "width": 390, "height": 102}, 0.1)
            near(carousel.get_by_role("button", name="Pemasukan", exact=True).bounding_box(),
                 {"x": 26, "y": 424, "width": 130})
            transfer_width = carousel.get_by_role("button", name="Transfer", exact=True).bounding_box()
            assert transfer_width["x"] < 390 < transfer_width["x"] + transfer_width["width"]
            capture(page, args.screenshots, scheme, "original")

        frame.get_by_role("button", name="Sembunyikan saldo").press("Enter")
        expect(balance).to_have_text("Rp ••••••••")
        expect(frame.get_by_text("Rp27.349.500", exact=True)).to_have_count(0)
        frame.get_by_role("button", name="Tampilkan saldo").click()
        expect(balance).to_have_text("Rp27.349.500")
        carousel.evaluate("el => el.scrollLeft = el.scrollWidth")
        expect(carousel.get_by_role("button", name="Transfer")).to_be_in_viewport(ratio=0.98)
        assert carousel.evaluate("el => el.scrollLeft > 0")
        carousel.get_by_role("button", name="Transfer").press("Enter")
        dialog = page.get_by_role("dialog", name="Transfer")
        expect(dialog).to_be_visible()
        dialog.get_by_role("button", name="Tutup").click()
        expect(dialog).not_to_be_visible()

        page.goto(args.url + "?kontras=kandidat")
        expect(balance).to_have_text("Rp27.349.500")
        action_text = carousel.get_by_text("Pemasukan", exact=True)
        expect(action_text).to_have_css("color", "rgb(23, 21, 50)")
        assert ratio("rgb(23,21,50)", "rgb(217,116,187)") >= 4.5
        if scheme == "light":
            expect(hello).to_have_css("color", "rgb(160, 62, 130)")
            expect(frame.get_by_text("Total saldo")).to_have_css("color", "rgb(229, 160, 213)")
            expect(summaries.get_by_text("Pemasukan", exact=True)).to_have_css("color", "rgb(105, 104, 126)")
            assert ratio("rgb(186,81,157)", "rgb(247,247,250)") >= 3
        else:
            expect(hello).to_have_css("color", "rgb(232, 133, 205)")
        if width == 390:
            capture(page, args.screenshots, scheme, "contrast")

        page.goto(args.url + "?teks=besar&nominal=panjang")
        expect(balance).to_have_text("Rp9.007.199.254.740.991")
        expect(summaries.get_by_test_id("violet-money")).to_have_text(
            ["Rp227.000.000.000.000", "Rp91.155.000.000.000"]
        )
        frame.evaluate("""el => {
          for (const text of el.querySelectorAll('[dir=auto]')) {
            const {fontSize, lineHeight} = getComputedStyle(text);
            text.style.fontSize = parseFloat(fontSize) * 1.5 + 'px';
            if (lineHeight !== 'normal') text.style.lineHeight = parseFloat(lineHeight) * 1.5 + 'px';
          }
        }""")
        cdp = context.new_cdp_session(page)
        cdp.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "bottom": 34, "left": 0, "right": 0}})
        page.wait_for_function("getComputedStyle(document.querySelector('[data-violet-safe=home]')).paddingTop === '59px'")
        assert scroll.bounding_box()["y"] == 59
        assert dock.bounding_box()["y"] + dock.bounding_box()["height"] == 832
        amount_bounds(frame)
        last = summaries.last.get_by_test_id("violet-sparkline")
        last.scroll_into_view_if_needed()
        expect(last).to_be_in_viewport()
        assert last.bounding_box()["y"] + last.bounding_box()["height"] < dock.bounding_box()["y"] + 35
        assert not errors, errors
        print(f"Lulus Beranda {scheme} {width} px · geometri, carousel, kontrol, inset dan kontras.")


def verify_theme_toggle(browser, url):
    with browser.new_context(viewport={"width": 390, "height": 844}, color_scheme="light") as context:
        page = context.new_page()
        page.goto(url.rsplit("/", 1)[0] + "/violet-foundation")
        frame = page.get_by_test_id("violet-frame")
        toggle = frame.get_by_role("button", name="Uji kontras")
        tile = frame.get_by_role("button", name="Pemasukan", exact=True).get_by_text("Pemasukan", exact=True)
        toggle.click()
        expect(tile).to_have_css("color", "rgb(23, 21, 50)")
        frame.get_by_role("button", name="Tema gelap").click()
        expect(toggle).to_have_attribute("aria-pressed", "true")
        expect(tile).to_have_css("color", "rgb(23, 21, 50)")
        frame.get_by_role("button", name="Tema terang").click()
        expect(frame.get_by_text("Financuy", exact=True)).to_have_css("color", "rgb(160, 62, 130)")
        frame.get_by_role("button", name="Buka Beranda").click()
        expect(page.get_by_test_id("violet-home")).to_be_visible()
        assert "kontras=kandidat" in page.url
        page.go_back()
        expect(toggle).to_have_attribute("aria-pressed", "true")
        toggle.click()
        expect(tile).to_have_css("color", "rgb(255, 255, 255)")
        print("Lulus persistensi kandidat lintas tema dan tautan pratinjau V1.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3868/showcase/violet-home")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    with sync_playwright() as runner, runner.chromium.launch(executable_path="/usr/bin/chromium") as browser:
        for scheme in ("light", "dark"):
            for width in (320, 390, 430):
                exercise(browser, args, width, scheme)
        verify_theme_toggle(browser, args.url)
