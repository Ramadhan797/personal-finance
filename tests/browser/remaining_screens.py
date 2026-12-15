"""Verifikasi tampilan asisten, simulasi, kalender, dan Profil dengan buku sintetis."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(browser, url, width, height, shots):
    context = browser.new_context(
        viewport={"width": width, "height": height}, reduced_motion="reduce"
    )
    page = context.new_page()
    page.clock.set_fixed_time("2026-12-10T02:00:00Z")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def button(label):
        return page.get_by_role("button", name=label, exact=True).filter(visible=True)

    def click(label):
        button(label).click()

    def fill(label, value):
        page.get_by_label(label, exact=True).filter(visible=True).fill(value)

    def visible(label):
        expect(page.get_by_text(label, exact=True).filter(visible=True).first).to_be_visible()

    def pick(label, choice):
        click(label)
        click(choice)

    def shot(name):
        if shots:
            shots.mkdir(parents=True, exist_ok=True)
            page.evaluate("document.fonts.ready")
            page.screenshot(path=shots / f"{name}-{width}.png", animations="disabled")

    page.goto(url)
    fill("Nama dompet", "Dompet contoh")
    fill("Saldo awal (Rp)", "3000000")
    click("Mulai mencatat")
    click("Target tabungan")
    click("Tambah target")
    fill("Nama target", "Liburan contoh")
    fill("Target (Rp)", "1000000")
    fill("Tanggal target (opsional)", "2027-01-10")
    click("Simpan target")
    visible("dari Rp1.000.000 · 0%")

    page.goto(url + "/kewajiban")
    click("Tambah utang")
    fill("Judul", "Pinjaman contoh")
    fill("Nama pemberi pinjaman", "Kreditur contoh")
    fill("Pokok awal (Rp)", "600000")
    fill("Jatuh tempo (opsional)", "2026-12-12")
    click("Simpan catatan")
    visible("Pinjaman contoh")

    page.goto(url + "/kalender")
    visible("Tidak ada agenda pada tanggal ini.")
    day = button("2026-12-12 · 1 agenda")
    rect = day.bounding_box()
    assert rect["width"] >= 44 and rect["height"] >= 44, rect
    first = button("2026-12-07 · 0 agenda").bounding_box()
    last = button("2026-12-13 · 0 agenda").bounding_box()
    assert first["y"] == last["y"] and 0 <= first["x"] < last["x"] < width, (first, last)
    assert last["x"] + last["width"] <= width, last
    day.click()
    visible("Pinjaman contoh")
    if width == 390:
        shot("kalender")

    page.goto(url + "/asisten")
    fill("Ceritakan transaksi", "Beli kopi 25rb hari ini")
    page.get_by_label("Ceritakan transaksi", exact=True).press("Enter")
    visible("Tinjau draf")
    visible("Rp25.000")
    expect(button("Konfirmasi dan simpan")).to_be_disabled()
    if width == 390:
        page.get_by_text("Ceritakan transaksi dalam satu kalimat. Tinjau drafnya sebelum menyimpan.").evaluate(
            "(element) => element.scrollIntoView({block: 'start'})"
        )
        shot("asisten-draf")
    click("Buang draf")
    click("Mode tanya keuangan")
    fill("Pertanyaan keuangan", "Saldo")
    page.get_by_label("Pertanyaan keuangan", exact=True).press("Enter")
    visible("Rp3.000.000")
    click("Mode catat transaksi")
    click("Simulasi keuangan")
    for kind, metric in (
        ("Batas belanja harian", "Batas simulasi per hari"),
        ("Proyeksi arus kas", "Proyeksi saldo akhir"),
        ("Kesiapan membayar tagihan", "Kekurangan untuk tagihan"),
        ("Kemampuan membeli", "Sisa setelah pembelian"),
        ("Target tabungan", "Setoran simulasi per hari"),
        ("Pelunasan utang", "Jumlah pembayaran"),
        ("Dana darurat", "Target dana darurat"),
    ):
        pick("Jenis simulasi", kind)
        if kind == "Kemampuan membeli":
            fill("Harga pembelian (Rp)", "400000")
        elif kind == "Target tabungan":
            pick("Target aktif", "Liburan contoh")
        elif kind == "Pelunasan utang":
            pick("Utang yang disimulasikan", "Pinjaman contoh · Kreditur contoh")
            fill("Pembayaran pokok per bulan (Rp)", "200000")
        elif kind == "Dana darurat":
            fill("Biaya hidup per bulan (Rp)", "300000")
        click("Hitung simulasi")
        visible("Hasil simulasi")
        visible(metric)
        visible("Asumsi perhitungan")

    page.goto(url)
    click("Profil")
    visible("Cadangan dan pemulihan")
    visible("Laporan")
    nav = page.get_by_test_id("primary-navigation")
    expect(nav.get_by_role("button", name="Profil")).to_have_attribute("aria-current", "page")
    if width == 375:
        shot("profil")
    for action, route in (
        ("Cadangan terenkripsi", "/cadangan"),
        ("Ekspor laporan CSV", "/csv"),
        ("Ekspor laporan PDF", "/pdf"),
    ):
        click(action)
        expect(page).to_have_url(url + route)
        click("Kembali")
        expect(page).to_have_url(url + "/profil")
    click("Keamanan PIN")
    fill("PIN baru", "125689")
    fill("Konfirmasi PIN baru", "125689")
    click("Simpan PIN")
    visible("PIN telah diaktifkan.")
    page.goto(url + "/profil")
    visible("Buka dengan PIN")
    expect(nav).to_have_count(0)
    fill("PIN", "125689")
    click("Buka buku")
    visible("Cadangan dan pemulihan")
    assert not errors, errors
    context.close()
    print(f"{width} × {height} lulus: kalender, keyboard asisten, tujuh simulasi, Profil dan PIN.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    with sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"]) as browser:
            for size in ((390, 844), (375, 812)):
                exercise(browser, args.url, *size, args.screenshots)
