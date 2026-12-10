"""Uji penerimaan analitik terhadap ekspor web. Semua data dibuat pada profil sementara."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

def exercise(page, url, shots, width):
    button = lambda label: page.get_by_role("button", name=label, exact=True)
    field = lambda label: page.get_by_role("textbox", name=label, exact=True)
    text = lambda label: page.get_by_text(label, exact=True).filter(visible=True).first
    def pick(label, value):
        button(label).and_(page.locator(':not([data-testid="primary-navigation"] *)')).click()
        button(value).click()

    page.goto(url)
    field("Nama dompet").fill("Bank contoh")
    field("Saldo awal (Rp)").fill("1.000.000")
    button("Mulai mencatat").click()
    for kind, category, amount in [
        ("Pemasukan","Gaji","350.000"), ("Pengeluaran","Makanan","25.000"),
        ("Pengeluaran","Bensin","50.000"), ("Pengeluaran","Nongkrong","25.000")
    ]:
        button("Tambah transaksi").click()
        if kind == "Pemasukan":
            pick("Jenis transaksi", kind)
        field("Judul transaksi").fill(category+" contoh")
        field("Nominal (Rp)").fill(amount)
        pick("Kategori", category)
        button("Simpan transaksi").click()
        page.wait_for_url("**/")
        expect(text(category+" contoh")).to_be_visible()
    expect(text("Rp1.250.000")).to_be_visible()
    button("Statistik").click()
    expect(text("Rp250.000")).to_be_visible()
    expect(text("Rp350.000")).to_be_visible()
    expect(text("Rp100.000")).to_be_visible()
    expect(text("50%")).to_be_visible()
    expect(text("71,4%")).to_be_visible()
    if shots:
        page.evaluate("document.fonts.ready")
        page.screenshot(path=str(shots/f"statistik-{width}.png"))
    page.get_by_role("button",name="Bensin 50%",exact=False).click()
    expect(text("1 transaksi")).to_be_visible()
    expect(text("Bensin contoh")).to_be_visible()
    button("Kembali").click()
    pick("Periode","Bulan lalu")
    expect(text("Belum ada pengeluaran pada periode ini.")).to_be_visible()
    pick("Periode","Rentang khusus")
    field("Dari tanggal (WIB)").fill("2025-02-30")
    expect(text("Periksa rentang tanggal. Gunakan format YYYY-MM-DD.")).to_be_visible()
    pick("Periode","Tahun ini")
    button("Filter").click()
    pick("Kategori","Makanan · Pengeluaran")
    expect(text("Rp25.000")).to_be_visible()
    expect(text("100%")).to_be_visible()
    pick("Kategori","Semua")
    pick("Dompet","Bank contoh")
    button("Bulanan").click()
    expect(text("Perbandingan antarbulan")).to_have_count(1)
    if shots:
        text("Tren pengeluaran").evaluate("(el)=>el.scrollIntoView({block:'start'})")
        page.screenshot(path=str(shots/f"tren-{width}.png"))
    button("Mingguan").click()
    button("Harian").click()
    print(f"Analitik dan riwayat {width} px lulus.", flush=True)

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--url",default="http://localhost:3000")
    parser.add_argument("--chromium")
    parser.add_argument("--screenshots",type=Path)
    args=parser.parse_args()
    if args.screenshots: args.screenshots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as runner:
        browser=runner.chromium.launch(executable_path=args.chromium,args=["--no-sandbox"])
        for width,height in [(390,844),(375,812)]:
            context=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=2)
            page=context.new_page()
            page.clock.set_fixed_time("2026-12-10T01:00:00Z")
            errors=[]
            page.on("pageerror",lambda err:errors.append(str(err)))
            try:
                exercise(page,args.url,args.screenshots,width)
                assert not errors,errors
            finally:
                context.close()
        browser.close()
