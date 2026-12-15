"""Beranda produksi P4.1 dengan buku sintetis di konteks Chromium sekali pakai."""

import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(browser, url, screenshots):
    with browser.new_context(viewport={"width": 390, "height": 844}, color_scheme="light") as context:
        page = context.new_page()
        page.clock.set_fixed_time("2026-12-15T05:00:00Z")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        def button(label):
            return page.get_by_role("button", name=label, exact=True).filter(visible=True)

        def fill(label, value):
            page.get_by_label(label, exact=True).filter(visible=True).fill(str(value))

        def at(route):
            expect(page).to_have_url(url + route)

        def home():
            page.goto(url + "/")
            expect(page.get_by_role("heading", name="Beranda")).to_be_visible()

        def transaction(title, amount, category, date, action):
            button(action).click()
            expected_kind = "Pemasukan" if action == "Pemasukan" else "Pengeluaran"
            expect(button("Jenis transaksi")).to_contain_text(expected_kind)
            fill("Judul transaksi", title)
            fill("Nominal (Rp)", amount)
            button("Kategori").click()
            button(category).click()
            fill("Tanggal dan waktu WIB", date)
            button("Simpan transaksi").click()
            at("/")

        page.goto(url)
        fill("Nama dompet", "Dompet sintetis")
        fill("Saldo awal (Rp)", "1000000")
        button("Mulai mencatat").click()
        home_view = page.get_by_test_id("home-scroll")
        balance = page.get_by_test_id("home-balance")
        chart = page.get_by_test_id("soft-chart")
        expect(home_view.get_by_text("Belum ada transaksi.", exact=True)).to_be_visible()
        expect(home_view.get_by_text("Belum ada arus kas pada enam bulan ini.")).to_be_visible()
        expect(balance).to_have_text("Rp1.000.000")
        transaction("Belanja contoh", 225000, "Makanan", "2026-12-01 00:00", "Pengeluaran")
        expect(chart.get_by_text("−Rp225.000", exact=True)).to_be_visible()
        assert float(chart.get_by_test_id("soft-chart-bar").last.get_attribute("height")) > 0
        assert float(chart.get_by_test_id("soft-chart-bar").last.get_attribute("y")) == 0
        for month, amount in enumerate((900000, 1860000, 1320000, 2640000, 1650000), 7):
            transaction(f"Pemasukan contoh {month:02}", amount, "Gaji", f"2026-{month:02}-25 12:00", "Pemasukan")
        transaction("Belanja November", 440000, "Belanja", "2026-11-30 23:59", "Pengeluaran")
        transaction("Gaji contoh", 3500000, "Gaji", "2026-12-14 09:15", "Pemasukan")
        transaction("Makan siang", 75000, "Makanan", "2026-12-15 11:30", "Pengeluaran")
        expect(balance).to_have_text("Rp12.130.000")
        expect(home_view.get_by_text("Desember 2026 · WIB")).to_be_visible()
        expect(page.get_by_test_id("home-hero").get_by_test_id("soft-money")).to_have_text(["Rp3.500.000", "Rp300.000"])
        expect(chart.get_by_text("Rp3.200.000", exact=True)).to_be_visible()
        expect(chart.get_by_role("img")).to_have_attribute("aria-label", r"Arus kas bersih, Juli 2026 hingga Desember 2026: Juli 2026 Rp900.000, Agustus 2026 Rp1.860.000, September 2026 Rp1.320.000, Oktober 2026 Rp2.640.000, November 2026 Rp1.210.000, Desember 2026 Rp3.200.000.")
        expect(page.get_by_test_id("home-available")).to_have_text("Dana bebas alokasi · Rp12.130.000")

        for scheme in ("light", "dark"):
            page.emulate_media(color_scheme=scheme)
            for width in (320, 390, 430):
                page.set_viewport_size({"width": width, "height": 844})
                expect(balance).to_have_text("Rp12.130.000")
                nav = page.get_by_test_id("primary-navigation").filter(visible=True)
                fab = nav.get_by_test_id("soft-fab").bounding_box()
                assert abs(fab["width"] - 74) < 0.1 and abs(fab["height"] - 74) < 0.1
                assert abs(fab["x"] - (width - 74) / 2) < 1
                assert home_view.evaluate("el => el.scrollWidth === el.clientWidth")
                assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
                scroll_box = home_view.bounding_box()
                assert scroll_box["y"] + scroll_box["height"] <= nav.bounding_box()["y"] + 0.1
                expect(button("Beranda")).to_have_attribute("aria-current", "page")
                expect(home_view.get_by_role("img", name="Fluent Fox")).to_have_count(0)
                for label in ("Pemasukan", "Pengeluaran", "Transfer antar-dompet", "Jadwal"):
                    box = button(label).bounding_box()
                    assert min(box["width"], box["height"]) >= 44
                if width == 390 and screenshots:
                    screenshots.mkdir(parents=True, exist_ok=True)
                    page.evaluate("document.fonts.ready")
                    page.screenshot(path=screenshots / f"beranda-produksi-{scheme}.png", animations="disabled")
                print(f"Lulus Beranda {scheme} {width} × 844: grid, grafik, dok dan inset.", flush=True)

        cdp = context.new_cdp_session(page)
        cdp.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "bottom": 34, "left": 0, "right": 0}})
        page.wait_for_function("document.querySelector('[data-testid=home-scroll]').getBoundingClientRect().top === 59")
        dock_bounds = page.get_by_test_id("primary-navigation").bounding_box()
        assert dock_bounds["height"] == 149 and dock_bounds["y"] + dock_bounds["height"] == 844
        assert home_view.bounding_box()["height"] + 59 == dock_bounds["y"]
        cdp.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 0, "bottom": 0, "left": 0, "right": 0}})
        page.wait_for_function("document.querySelector('[data-testid=home-scroll]').getBoundingClientRect().top === 0")

        button("Sembunyikan saldo").press("Enter")
        expect(balance).to_have_text("Rp ••••••")
        expect(balance).to_have_attribute("aria-label", "Saldo disembunyikan")
        expect(chart).to_have_count(0)
        assert not home_view.evaluate(r"""el => {
          const text = el.innerText + ' ' + [...el.querySelectorAll('[aria-label], [aria-valuetext]')]
            .map(node => [node.getAttribute('aria-label'), node.getAttribute('aria-valuetext')].join(' ')).join(' ');
          return /Rp\d/.test(text);
        }""")
        button("Tampilkan saldo").click()
        expect(balance).to_have_text("Rp12.130.000")

        for label, route in [
            ("Jadwal", "/jadwal"), ("Buka kalender keuangan", "/kalender"),
            ("Asisten lokal", "/asisten"), ("Buka statistik arus kas", "/statistik"),
            ("Lihat riwayat", "/riwayat"), ("Dompet", "/dompet"), ("Profil", "/profil"),
            ("Target tabungan", "/target"), ("Utang & piutang", "/kewajiban"),
        ]:
            button(label).click()
            at(route)
            home()

        button("Dompet").click()
        button("Tambah dompet").click()
        fill("Nama dompet", "Tujuan sintetis")
        button("Simpan dompet").click()
        at("/dompet")
        home()
        button("Transfer antar-dompet").click()
        expect(button("Jenis transaksi")).to_contain_text("Transfer")
        fill("Judul transaksi", "Transfer contoh")
        fill("Nominal (Rp)", 100000)
        button("Dompet tujuan").click()
        button("Tujuan sintetis").click()
        button("Simpan transaksi").click()
        at("/")
        expect(balance).to_have_text("Rp12.130.000")
        page.reload()
        expect(balance).to_have_text("Rp12.130.000")
        expect(home_view.get_by_text("Transfer contoh", exact=True)).to_be_visible()
        expect(chart.get_by_text("Rp3.200.000", exact=True)).to_be_visible()
        home_view.evaluate("el => { el.scrollTop = el.scrollHeight; }")
        last = button("Lisensi ikon dan font")
        expect(last).to_be_in_viewport(ratio=1)
        assert last.bounding_box()["y"] + last.bounding_box()["height"] < page.get_by_test_id("primary-navigation").bounding_box()["y"]
        last.click()
        expect(page.get_by_role("dialog", name="Lisensi ikon dan font")).to_be_visible()
        assert not errors, errors
        print("Lulus transaksi, batas WIB, saldo negatif bulanan, privasi, persistensi, navigasi dan lisensi.")


def long_amount(browser, url):
    with browser.new_context(viewport={"width": 320, "height": 844}) as context:
        page = context.new_page()
        page.goto(url)
        page.get_by_label("Nama dompet", exact=True).fill("Dompet nominal panjang")
        page.get_by_label("Saldo awal (Rp)", exact=True).fill("123456789012345")
        page.get_by_role("button", name="Mulai mencatat").click()
        balance = page.get_by_test_id("home-balance")
        expect(balance).to_have_text("Rp123.456.789.012.345")
        assert balance.evaluate("""node => {
          const sample = getComputedStyle(node);
          node.style.fontSize = parseFloat(sample.fontSize) * 1.5 + 'px';
          node.style.lineHeight = parseFloat(sample.lineHeight) * 1.5 + 'px';
          const bounds = node.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(node);
          return [...range.getClientRects()].every(r => r.left >= bounds.left - 1 && r.right <= bounds.right + 1);
        }""")
        expect(page.get_by_test_id("soft-fab")).to_be_visible()
        print("Lulus nominal panjang dan teks simulasi 150% pada lebar 320 px.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3875")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    with sync_playwright() as runner, runner.chromium.launch(executable_path="/usr/bin/chromium") as browser:
        exercise(browser, args.url.rstrip("/"), args.screenshots)
        long_amount(browser, args.url.rstrip("/"))
