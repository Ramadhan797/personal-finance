"""Periksa Beranda Soft Playful dari ekspor web dan validasi aset yang dipakai."""
import argparse
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

from violet_foundation import ratio

ROOT = Path(__file__).resolve().parents[2]
DESIGN = ROOT / "docs/design/soft-playful"


def checksum(data):
    return hashlib.sha256(data).hexdigest()


def verify_sources(ios):
    manifest = json.loads((DESIGN / "ASSET_MANIFEST.json").read_text())
    sources = {entry["id"]: entry for entry in manifest["assets"]}
    directory = ROOT / "src/showcase/soft-playful"
    icons = re.findall(r'^  ("[^"]+"): (".*"),$', (ROOT / "src/design/soft-playful/icons.tsx").read_text(), flags=re.M)
    assert {json.loads(name) for name, _ in icons} == {entry["id"] for entry in sources.values() if entry.get("library") == "lucide"}
    for name, xml in icons:
        entry = sources[json.loads(name)]
        assert checksum(json.loads(xml).encode()) == entry["sha256"]
        assert checksum((DESIGN / entry["path"]).read_bytes()) == entry["sha256"]
    for font in ("regular", "bold", "black"):
        entry = sources[f"lato-{font}"]
        assert checksum((ROOT / entry["path"]).read_bytes()) == entry["sha256"]
    shared = ROOT / "src/design/soft-playful/notices.ts"
    notices = json.loads(shared.read_text().split("export const sharedNotices = ")[1].split(" as const;")[0])
    notices["fluent"] = json.loads((directory / "notices.ts").read_text().split("export const fluentNotice = ")[1].split(";\n")[0])
    assert notices["lato"].encode() == (ROOT / "src/design/soft-playful/fonts/OFL.txt").read_bytes()
    for library, key in [("fluentui-emoji", "fluent"), ("lucide", "lucide")]:
        entry = manifest["sources"][library]
        assert checksum(notices[key].encode()) == entry["notice_sha256"]
        assert notices[key].encode() == (DESIGN / entry["notice_path"]).read_bytes()
    fox = sources["fox_3d"]
    assert checksum((DESIGN / fox["path"]).read_bytes()) == fox["sha256"]
    if ios:
        exported = json.loads((ios / "metadata.json").read_text())["fileMetadata"]["ios"]["assets"]
        hashes = {checksum((ios / asset["path"]).read_bytes()) for asset in exported}
        assert fox["sha256"] in hashes
        assert {sources[f"lato-{font}"]["sha256"] for font in ("regular", "bold", "black")} <= hashes
    return fox["sha256"]


def near(node, **coordinates):
    bounds = node.bounding_box()
    for name, value in coordinates.items():
        assert abs(bounds[name] - value) < 0.6, (bounds, coordinates)


def css_rgb(hex_color):
    return "rgb(" + ",".join(str(int(hex_color[i:i+2], 16)) for i in (1, 3, 5)) + ")"


def check_amounts(home):
    assert home.locator('[data-testid="soft-balance"], [data-testid="soft-money"]').evaluate_all(
        """nodes => nodes.every(node => {
          const bounds = node.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(node);
          return [...range.getClientRects()].every(r =>
            r.left >= bounds.left - 1 && r.right <= bounds.right + 1 &&
            r.top >= bounds.top - 2 && r.bottom <= bounds.bottom + 2
          ) && getComputedStyle(node).fontVariantNumeric === 'tabular-nums';
        })"""
    )


def exercise(browser, url, scheme, width, screenshots, fox_hash):
    with browser.new_context(viewport={"width": width, "height": 844}, color_scheme=scheme) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
        page.goto(url)
        home = page.get_by_test_id("soft-home")
        scroll = home.get_by_test_id("soft-scroll")
        hero = home.get_by_test_id("soft-hero")
        balance = home.get_by_test_id("soft-balance")
        chart = home.get_by_test_id("soft-chart")
        dock = home.get_by_test_id("soft-dock")
        fab = dock.get_by_test_id("soft-fab")
        expect(balance).to_have_text("Rp27.349.500")
        expect(home.get_by_role("img", name=re.compile("Arus kas bersih, Juli hingga Desember"))).to_have_count(1)
        expect(home.get_by_test_id("soft-actions").get_by_role("button")).to_have_count(4)

        min_bar = chart.get_by_test_id("soft-chart-bar").first.get_attribute("fill")
        assert ratio(css_rgb(min_bar), chart.evaluate("el => getComputedStyle(el).backgroundColor")) >= 3
        for stop in hero.locator("stop").all():
            assert ratio("rgb(255,255,255)", css_rgb(stop.get_attribute("stop-color"))) >= 4.5
        near(fab, x=(width - 74) / 2, y=707, width=74, height=74)
        for button in home.get_by_role("button").all():
            bounds = button.bounding_box()
            assert min(bounds["width"], bounds["height"]) >= 43.9, (button.get_attribute("aria-label"), bounds)
        left = dock.get_by_role("button", name="Dompet").bounding_box()
        right = dock.get_by_role("button", name="Statistik").bounding_box()
        assert left["x"] + left["width"] < fab.bounding_box()["x"] < fab.bounding_box()["x"] + 74 < right["x"]
        assert scroll.evaluate("el => el.scrollWidth === el.clientWidth")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        check_amounts(home)

        if width == 390:
            assert balance.evaluate("""node => {
              const sample = node.cloneNode(false);
              Object.assign(sample.style, {position: 'absolute', width: 'max-content', visibility: 'hidden'});
              node.parentNode.appendChild(sample);
              const widths = [...'0123456789'].map(digit => {
                sample.textContent = digit;
                return sample.getBoundingClientRect().width;
              });
              sample.remove();
              return Math.max(...widths) - Math.min(...widths) < 0.1;
            }""")
            near(hero, x=20, y=120, width=350, height=170)
            near(home.get_by_test_id("soft-fox"), x=245, y=121, width=125, height=133)
            near(home.get_by_test_id("soft-actions"), x=20, y=342, width=350, height=73)
            near(chart, x=20, y=453, width=350, height=91)
            near(home.get_by_test_id("soft-activity"), x=20, y=573, width=350, height=132)
            near(home.get_by_test_id("soft-dock-path"), x=0, y=742, width=390, height=102)
            fox_src = home.get_by_test_id("soft-fox").locator("img").get_attribute("src")
            assert checksum(context.request.get(urljoin(url, fox_src)).body()) == fox_hash
            cdp = context.new_cdp_session(page)
            cdp.send("DOM.enable")
            cdp.send("CSS.enable")
            root_id = cdp.send("DOM.getDocument")["root"]["nodeId"]
            for target in ("soft-balance", "soft-money"):
                node_id = cdp.send("DOM.querySelector", {"nodeId": root_id, "selector": f'[data-testid="{target}"]'})["nodeId"]
                fonts = cdp.send("CSS.getPlatformFontsForNode", {"nodeId": node_id})["fonts"]
                assert any(font["isCustomFont"] and "Lato" in font["familyName"] for font in fonts), fonts
            if screenshots:
                screenshots.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=screenshots / f"soft-playful-{scheme}.png")

        home.get_by_role("button", name="Sembunyikan saldo").press("Enter")
        expect(balance).to_have_text("Rp ••••••••")
        expect(home.get_by_text("Rp22.700.000", exact=True)).to_have_count(0)
        home.get_by_role("button", name="Tampilkan saldo").click()
        expect(balance).to_have_text("Rp27.349.500")
        fab.click()
        dialog = page.get_by_role("dialog", name="Tambah transaksi")
        expect(dialog).to_be_visible()
        dialog.get_by_role("button", name="Tutup").click()
        expect(dialog).not_to_be_visible()
        dock.get_by_role("button", name="Statistik").click()
        dialog = page.get_by_role("dialog", name="Statistik")
        dialog.get_by_role("button", name="Masuk").click()
        expect(dialog.get_by_role("button", name="Masuk")).to_have_attribute("aria-pressed", "true")
        expect(dialog.get_by_role("img", name=re.compile("Pemasukan, Juli hingga Desember"))).to_be_visible()
        slices = dialog.get_by_test_id("soft-donut-slice")
        expect(slices).to_have_count(4)
        panel_color = dialog.locator("svg:has([data-testid=soft-donut-slice])").evaluate(
            "el => getComputedStyle(el.parentElement).backgroundColor"
        )
        assert all(ratio(css_rgb(slice_.get_attribute("stroke")), panel_color) >= 3 for slice_ in slices.all())
        expect(dialog.get_by_role("progressbar", name="Laptop baru")).to_have_attribute("aria-valuenow", "62")
        dialog.get_by_role("button", name="Tutup").click()
        if width == 390:
            dock.get_by_role("button", name="Profil").click()
            page.get_by_role("button", name="Tema gelap" if scheme == "light" else "Tema terang").click()
            expect(page.locator("[data-violet-safe=home]")).to_have_css(
                "background-color", "rgb(23, 21, 50)" if scheme == "light" else "rgb(252, 250, 254)"
            )
            page.get_by_role("button", name="Lisensi aset").click()
            expect(page.get_by_text("Copyright (c) Microsoft Corporation.", exact=False)).to_be_visible()
            page.get_by_role("button", name="Tutup").click()

        page.goto(url + "?kontras=referensi")
        expect(balance).to_have_text("Rp27.349.500")
        assert chart.get_by_test_id("soft-chart-bar").first.get_attribute("fill") != min_bar
        if scheme == "light":
            assert hero.locator("stop").first.get_attribute("stop-color") == "#A874DE"
        page.goto(url + "?nominal=panjang&teks=besar")
        expect(balance).to_have_text("Rp9.007.199.254.740.991")
        home.evaluate("""el => {
          for (const text of el.querySelectorAll('[dir=auto]')) {
            const {fontSize, lineHeight} = getComputedStyle(text);
            text.style.fontSize = parseFloat(fontSize) * 1.5 + 'px';
            if (lineHeight !== 'normal') text.style.lineHeight = parseFloat(lineHeight) * 1.5 + 'px';
          }
        }""")
        cdp = context.new_cdp_session(page)
        cdp.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "bottom": 34, "left": 0, "right": 0}})
        page.wait_for_function("getComputedStyle(document.querySelector('[data-violet-safe=home]')).paddingTop === '59px'")
        near(scroll, y=59)
        assert dock.bounding_box()["y"] + dock.bounding_box()["height"] == 832
        check_amounts(home)
        scroll.evaluate("el => el.scrollTop = el.scrollHeight")
        end = home.get_by_test_id("soft-activity").bounding_box()
        assert end["y"] + end["height"] <= dock.bounding_box()["y"]
        assert scroll.evaluate("el => el.scrollWidth === el.clientWidth")
        assert not errors, errors
        print(f"Lulus {scheme} {width} px · geometri, tipe, kontras, aset, interaksi, safe area")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3873/showcase/soft-playful")
    parser.add_argument("--screenshots", type=Path)
    parser.add_argument("--ios", type=Path)
    args = parser.parse_args()
    fox_hash = verify_sources(args.ios)
    with sync_playwright() as runner, runner.chromium.launch(executable_path="/usr/bin/chromium") as browser:
        for scheme in ("light", "dark"):
            for width in (320, 390, 430):
                exercise(browser, args.url, scheme, width, args.screenshots, fox_hash)
