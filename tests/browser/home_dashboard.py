"""Cakupan Beranda produksi dengan data sintetis di dua ukuran iPhone."""
import argparse
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(browser, url, size, shots, scheme):
    width, height = size
    context = browser.new_context(
        viewport={"width": width, "height": height}, reduced_motion="reduce", color_scheme=scheme
    )
    page = context.new_page()
    page.clock.set_fixed_time("2026-12-10T01:00:00Z")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def button(label):
        return page.get_by_role("button", name=label, exact=True).filter(visible=True)

    def click(label):
        button(label).click()

    def fill(label, value):
        page.get_by_label(label, exact=True).filter(visible=True).fill(value)

    def text(label):
        return page.get_by_text(label, exact=True).filter(visible=True).first

    def back():
        click("Kembali")
        expect(page).to_have_url(url + "/")

    def shot():
        if shots:
            shots.mkdir(parents=True, exist_ok=True)
            page.evaluate("document.fonts.ready")
            page.screenshot(path=shots / f"beranda-{width}.png", animations="disabled")

    page.goto(url)
    fill("Nama dompet", "Dompet contoh")
    fill("Saldo awal (Rp)", "123.456.789.012.345")
    click("Mulai mencatat")
    nav = page.get_by_test_id("primary-navigation")
    scroll = page.get_by_test_id("home-scroll")
    expect(nav).to_be_visible()
    expect(button("Beranda")).to_have_attribute("aria-current", "page")
    click("Beranda")
    expect(page).to_have_url(url + "/")
    expect(text("Belum ada pengeluaran.")).to_be_visible()
    expect(text("Belum ada transaksi.")).to_be_visible()
    expect(text("Belum ada arus kas selama 7 hari ini.")).to_be_visible()

    for label in ("Tambah transaksi", "Transfer antar-dompet", "Asisten lokal", "Beranda", "Dompet", "Statistik", "Profil"):
        rect = button(label).bounding_box()
        assert rect["width"] >= 44 and rect["height"] >= 44, (label, rect)

    if width == 375:
        shot()

    for label, route in (
        ("Transfer antar-dompet", "/transaksi?kind=transfer"),
        ("Asisten lokal", "/asisten"),
        ("Dompet", "/dompet"),
        ("Statistik", "/statistik"),
        ("Profil", "/profil"),
    ):
        click(label)
        expect(page).to_have_url(url + route)
        if label == "Transfer antar-dompet":
            expect(page.get_by_role("heading", name=label, exact=True)).to_be_visible()
        back()

    click("Catat transaksi")
    expect(page).to_have_url(url + "/transaksi")
    back()
    click("Tambah transaksi")
    expect(page).to_have_url(url + "/transaksi")
    fill("Judul transaksi", "Belanja kebutuhan")
    fill("Nominal (Rp)", "125.000")
    click("Buat kategori baru")
    fill("Nama kategori", "Kuliner Uji")
    click("Simpan kategori")
    click("Simpan transaksi")
    expect(page).to_have_url(url + "/")
    expect(text("Belanja kebutuhan")).to_be_visible()
    expect(text("100%")).to_be_visible()
    expect(text("Belum ada transaksi.")).to_have_count(0)

    active_day = button("10 Des 2026, pemasukan Rp0, pengeluaran Rp125.000")
    earlier_day = button("9 Des 2026, pemasukan Rp0, pengeluaran Rp0")
    expect(active_day).to_have_attribute("aria-pressed", "true")
    earlier_day.focus()
    page.keyboard.press("Enter")
    expect(earlier_day).to_have_attribute("aria-pressed", "true")
    exact = page.get_by_role("status").filter(has_text="9 Des 2026")
    expect(exact).to_contain_text("9 Des 2026 · WIB")
    expect(exact.get_by_text("Rp0", exact=True)).to_have_count(2)
    active_day.click()
    expect(active_day).to_have_attribute("aria-pressed", "true")
    expect(text("10 Des 2026 · WIB")).to_be_visible()
    click("Buka statistik arus kas")
    expect(page).to_have_url(url + "/statistik")
    back()

    balance = page.get_by_test_id("home-balance")
    expect(balance).to_have_text("Rp123.456.788.887.345")
    click("Sembunyikan saldo")
    expect(balance).to_have_text("Rp ••••••")
    expect(button("Tampilkan saldo")).to_be_focused()
    click("Tampilkan saldo")
    expect(balance).to_have_text("Rp123.456.788.887.345")
    assert balance.evaluate("""element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const text = range.getBoundingClientRect(), box = element.getBoundingClientRect();
        return range.getClientRects().length === 1 && text.width <= box.width;
    }""")

    row = page.get_by_role("button", name="Belanja kebutuhan, Pengeluaran, Rp125.000, 10 Des 2026")
    expect(row.get_by_test_id("transaction-category-icon")).to_have_text("◈")
    page.goto(url + "/kategori")
    fill("Cari kategori", "Kuliner Uji")
    click("Arsipkan")
    click("Diarsipkan")
    expect(text("Kuliner Uji")).to_be_visible()
    page.goto(url + "/")
    expect(row.get_by_test_id("transaction-category-icon")).to_have_text("◈")
    row.click()
    expect(page).to_have_url(re.compile(r"/detail\?"))
    back()
    shot()

    scroll.evaluate("(node) => { node.scrollTop = node.scrollHeight; }")
    last = button("Transaksi berulang")
    expect(last).to_be_in_viewport(ratio=1)
    last_box, dock_box = last.bounding_box(), nav.bounding_box()
    assert last_box["y"] + last_box["height"] <= dock_box["y"], (last_box, dock_box)
    assert dock_box["y"] + dock_box["height"] <= height - 12
    click("Transaksi berulang")
    expect(page).to_have_url(url + "/jadwal")
    back()

    page.goto(url + "/pin")
    fill("PIN baru", "125689")
    fill("Konfirmasi PIN baru", "125689")
    click("Simpan PIN")
    expect(text("PIN telah diaktifkan.")).to_be_visible()
    page.goto(url)
    expect(text("Buka dengan PIN")).to_be_visible()
    expect(nav).to_have_count(0)
    expect(page.get_by_test_id("home-balance")).to_have_count(0)
    page.emulate_media(color_scheme="dark")
    page.wait_for_function("document.documentElement.style.colorScheme === 'dark'")
    expect(text("Buka dengan PIN")).to_be_visible()
    expect(nav).to_have_count(0)
    expect(page.get_by_test_id("home-balance")).to_have_count(0)
    fill("PIN", "125689")
    click("Buka buku")
    expect(nav).to_be_visible()
    expect(text("Belanja kebutuhan")).to_be_visible()
    click("Profil")
    expect(button("Sistem")).to_have_attribute("aria-pressed", "true")
    context.set_offline(True)
    click("Terang")
    page.wait_for_function("document.documentElement.style.colorScheme === 'light'")
    context.set_offline(False)
    page.reload()
    expect(text("Buka dengan PIN")).to_be_visible()
    page.wait_for_function("document.documentElement.style.colorScheme === 'light'")
    fill("PIN", "125689")
    click("Buka buku")
    click("Gelap")
    page.wait_for_function("document.documentElement.style.colorScheme === 'dark'")
    click("Sistem")
    page.emulate_media(color_scheme="light")
    page.wait_for_function("document.documentElement.style.colorScheme === 'light'")
    assert not errors, errors
    context.close()
    print(f"{width} × {height} {scheme} lulus: grafik, kategori, navigasi, nominal, gulir, keadaan kosong dan PIN.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--screenshots", type=Path)
    parser.add_argument("--scheme", choices=["light", "dark"], default="light")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"]) as browser:
            for size in ((390, 844), (375, 812)):
                exercise(browser, args.url, size, args.screenshots, args.scheme)
