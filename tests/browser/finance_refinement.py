"""Verifikasi input, daftar, filter, dan navigasi pada ekspor web dengan buku sintetis."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(page, url, width, shots):
    page.clock.set_fixed_time("2026-12-10T01:00:00Z")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def button(name):
        return page.get_by_role("button", name=name, exact=True).filter(visible=True)

    def click(name):
        button(name).click()

    def field(name):
        return page.get_by_label(name, exact=True).filter(visible=True)

    def visible(value):
        expect(page.get_by_text(value, exact=True).filter(visible=True).first).to_be_visible()

    def pick(name, choice):
        click(name)
        click(choice)

    def shot(name):
        if shots:
            shots.mkdir(parents=True, exist_ok=True)
            page.evaluate("document.fonts.ready")
            page.screenshot(path=shots / (name + ".png"), animations="disabled")

    page.goto(url)
    field("Nama dompet").fill("Bank contoh")
    field("Saldo awal (Rp)").fill("750.000.000.000.000")
    click("Mulai mencatat")
    click("Dompet")
    expect(page).to_have_url(url + "/dompet")
    nav = page.get_by_test_id("primary-navigation").filter(visible=True)
    expect(nav.get_by_role("button", name="Dompet")).to_have_attribute("aria-current", "page")
    visible("Rp750.000.000.000.000")
    field("Cari dompet").fill("z")
    visible("Belum ada dompet yang sesuai.")
    field("Cari dompet").fill("")
    click("Tambah dompet")
    field("Nama dompet").fill("Tunai")
    click("Simpan dompet")
    expect(page).to_have_url(url + "/dompet")
    nav.get_by_role("button", name="Beranda").click()
    expect(page).to_have_url(url + "/")

    click("Transfer antar-dompet")
    expect(page).to_have_url(url + "/transaksi?kind=transfer")
    expect(field("Nominal (Rp)")).to_have_attribute("inputmode", "numeric")
    field("Nominal (Rp)").fill("1,20")
    field("Nominal (Rp)").press("Tab")
    expect(field("Nominal (Rp)")).to_have_value("1,20")
    click("Simpan transaksi")
    visible("Isi nominal rupiah bulat yang lebih besar dari nol.")
    field("Nominal (Rp)").fill("123456789012345")
    field("Nominal (Rp)").press("Tab")
    expect(field("Nominal (Rp)")).to_have_value("123.456.789.012.345")
    expect(page.get_by_role("alert")).to_have_count(0)
    field("Judul transaksi").fill("Transfer contoh")
    click("Dompet tujuan")
    expect(page.get_by_role("dialog")).to_be_visible()
    field("Cari pilihan").fill("Tun")
    click("Tunai")
    expect(button("Dompet tujuan")).to_be_focused()
    # Footer masih dapat dijangkau tanpa menggulir ke akhir formulir.
    expect(button("Simpan transaksi")).to_be_in_viewport(ratio=1)
    visible("Rp123.456.789.012.345 dipindahkan dari Bank contoh ke Tunai.")
    if width == 390:
        button("Jenis transaksi").evaluate("(element) => element.scrollIntoView({block: 'start'})")
        shot("transfer-390")
    click("Simpan transaksi")
    expect(page).to_have_url(url + "/")

    click("Tambah transaksi")
    field("Judul transaksi").fill("Belanja contoh")
    field("Nominal (Rp)").fill("25000")
    click("Kategori")
    field("Cari pilihan").fill("zzzzz")
    visible("Tidak ada pilihan yang sesuai.")
    field("Cari pilihan").fill("Makan")
    click("Makanan")
    click("Simpan transaksi")
    expect(page).to_have_url(url + "/")
    click("Lihat riwayat")
    visible("2 transaksi")
    expect(page.get_by_role("heading", name="10 Des 2026", exact=True)).to_have_count(1)
    expect(page.get_by_role("button", name="Belanja contoh,", exact=False).filter(visible=True).get_by_test_id("transaction-category-icon").locator("svg")).to_be_visible()
    click("Filter transaksi")
    pick("Jenis transaksi", "Transfer")
    click("Tutup filter")
    visible("1 transaksi")
    visible("↔ Rp123.456.789.012.345")
    if width == 375:
        shot("riwayat-375")
    page.get_by_role("button", name="Transfer contoh", exact=False).click()
    visible("Rp123.456.789.012.345")
    visible("Dompet asal")
    visible("Dompet tujuan")
    click("Hapus transaksi")
    visible("Konfirmasi penghapusan")
    click("Batal")
    expect(page.get_by_text("Konfirmasi penghapusan", exact=True)).to_have_count(0)
    click("Kembali")
    field("Cari transaksi").fill("tidak cocok")
    visible("Tidak ada transaksi yang sesuai.")
    click("Kembali")

    click("Statistik")
    expect(nav.get_by_role("button", name="Statistik")).to_have_attribute("aria-current", "page")
    visible("−Rp25.000")
    visible("100%")
    if width == 390:
        shot("statistik-390")
    page.get_by_role("button", name="Makanan 100%", exact=False).click()
    visible("Belanja contoh")
    visible("1 transaksi")
    click("Kembali")
    pick("Periode", "Bulan lalu")
    visible("Belum ada pengeluaran pada periode ini.")
    nav.get_by_role("button", name="Dompet").click()
    expect(page).to_have_url(url + "/dompet")
    nav.get_by_role("button", name="Beranda").click()
    expect(page).to_have_url(url + "/")
    assert not errors, errors
    print(f"{width} px lulus: nominal panjang, keyboard, transfer, filter, statistik, dan navigasi.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--screenshots", type=Path)
    parser.add_argument("--scheme", choices=["light", "dark"], default="light")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"]) as browser:
            for size in [(390, 844), (375, 812)]:
                context = browser.new_context(
                    viewport={"width": size[0], "height": size[1]}, reduced_motion="reduce", color_scheme=args.scheme
                )
                try:
                    exercise(context.new_page(), args.url, size[0], args.screenshots)
                finally:
                    context.close()
