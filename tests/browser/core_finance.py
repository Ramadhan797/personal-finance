"""Uji penerimaan antarmuka dengan konteks browser baru dan data sintetis."""
import argparse
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

def exercise(page, url, shots):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    btn = lambda label: page.get_by_role("button", name=label, exact=True)
    box = lambda label: page.get_by_role("textbox", name=label, exact=True)
    def click(label):
        btn(label).click()
    def select(label, choice):
        click(label)
        click(choice)
    def snap(name):
        if shots:
            page.evaluate("document.fonts.ready")
            page.screenshot(path=str(shots / (name + ".png")), animations="disabled")
    def home():
        for _ in range(6):
            if urlparse(page.url).path == "/":
                expect(page.get_by_role("heading",name="Selamat datang")).to_be_visible()
                return
            previous=page.url
            click("Kembali")
            page.wait_for_function("(previous) => location.href !== previous", arg=previous)
        expect(page.get_by_text("Selamat datang", exact=True).filter(visible=True)).to_be_visible()
    def add(title, amount, category, income=False):
        click("Tambah transaksi")
        if income:
            select("Jenis transaksi", "Pemasukan")
        box("Judul transaksi").fill(title)
        box("Nominal (Rp)").fill(amount)
        select("Kategori", category)
        if title == "Makan siang":
            snap("tambah-transaksi")
        click("Simpan transaksi")
        expect(page.get_by_text(title, exact=True).filter(visible=True).first).to_be_visible()
    page.goto(url)
    box("Nama dompet").fill("BCA")
    box("Saldo awal (Rp)").fill("1.000.000")
    select("Jenis dompet", "Rekening bank")
    click("Mulai mencatat")
    expect(page.get_by_text("Selamat datang", exact=True).filter(visible=True)).to_be_visible()
    add("Makan siang", "25.000", "Makanan")
    add("Isi bensin", "50.000", "Bensin")
    add("Honor desain", "350.000", "Freelance", income=True)
    click("Tambah transaksi")
    box("Judul transaksi").fill("Periksa kendaraan")
    click("Buat kategori baru")
    box("Nama kategori").fill("Servis Motor")
    click("Simpan kategori")
    expect(box("Judul transaksi")).to_have_value("Periksa kendaraan")
    expect(btn("Kategori")).to_contain_text("Servis Motor")
    click("Kembali")
    click("Dompet")
    page.wait_for_url("**/dompet")
    click("Tambah dompet")
    box("Nama dompet").fill("DANA")
    select("Jenis dompet", "Uang elektronik")
    click("Sian")
    click("Simpan dompet")
    expect(page.get_by_text("DANA", exact=False).filter(visible=True).last).to_be_visible()
    home()
    click("Tambah transaksi")
    select("Jenis transaksi", "Transfer")
    box("Nominal (Rp)").fill("100.000")
    box("Judul transaksi").fill("Isi saldo DANA")
    select("Dompet tujuan", "DANA")
    click("Simpan transaksi")
    expect(page.get_by_text("Rp1.275.000", exact=True).filter(visible=True).first).to_be_visible()
    snap("beranda")
    click("Dompet")
    page.wait_for_url("**/dompet")
    expect(page.get_by_text("Rp1.175.000", exact=True).filter(visible=True)).to_be_visible()
    expect(btn("Tambah dompet")).to_be_visible()
    snap("dompet")
    home()
    click("Lihat riwayat")
    expect(page.get_by_text("4 transaksi", exact=True).filter(visible=True)).to_be_visible()
    snap("riwayat")
    click("Filter transaksi")
    select("Dompet", "DANA")
    expect(page.get_by_text("1 transaksi", exact=True).filter(visible=True)).to_be_visible()
    click("Hapus filter")
    box("Cari transaksi").fill("Isi bensin")
    page.get_by_text("Isi bensin",exact=True).filter(visible=True).click()
    click("Edit transaksi")
    box("Nominal (Rp)").fill("60.000")
    click("Simpan transaksi")
    expect(page.get_by_text("Rp60.000",exact=True).filter(visible=True)).to_be_visible()
    home()
    page.get_by_text("Makan siang",exact=True).filter(visible=True).click()
    click("Hapus transaksi")
    click("Batal")
    click("Hapus transaksi")
    click("Ya, hapus transaksi")
    expect(page.get_by_text("Rp1.290.000",exact=True).filter(visible=True)).to_be_visible()
    click("Profil")
    click("Kelola kategori")
    snap("kategori")
    box("Cari kategori").fill("Bensin")
    click("Arsipkan")
    click("Diarsipkan")
    expect(btn("Pulihkan")).to_be_visible()
    home()
    page.reload()
    expect(page.get_by_text("Rp1.290.000",exact=True).filter(visible=True)).to_be_visible()
    expect(page.get_by_text("Rp60.000",exact=True).filter(visible=True)).to_be_visible()
    click("Tambah transaksi")
    click("Kategori")
    expect(btn("Bensin")).to_have_count(0)
    click("Tutup")
    click("Kembali")
    page.get_by_text("Isi bensin",exact=True).filter(visible=True).click()
    expect(page.get_by_text("Bensin",exact=True).filter(visible=True)).to_be_visible()
    assert not errors, errors

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--screenshots", type=Path)
    parser.add_argument("--chromium")
    args=parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as runner:
        browser=runner.chromium.launch(executable_path=args.chromium, args=["--no-sandbox"])
        for width,height in [(390,844),(375,812)]:
            context=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=2)
            page=context.new_page()
            page.set_default_timeout(15000)
            try:
                exercise(page,args.url,args.screenshots if width==390 else None)
                print(f"{width} × {height} lulus.", flush=True)
            except Exception:
                print(page.url, page.locator("body").inner_text()[-2000:], flush=True)
                raise
            finally:
                context.close()
        browser.close()
