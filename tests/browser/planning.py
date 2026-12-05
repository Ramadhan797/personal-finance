"""Verifikasi perencanaan terhadap ekspor produksi pada profil sintetis sementara."""
import argparse
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

def exercise(context, url, shots, width):
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    btn = lambda name: page.get_by_role("button", name=name, exact=True)
    field = lambda name: page.get_by_role("textbox", name=name, exact=True)
    txt = lambda name: page.get_by_text(name, exact=True).filter(visible=True).first
    def shot(name):
        if shots:
            page.evaluate("document.fonts.ready")
            page.screenshot(path=str(shots / f"{name}-{width}.png"))
    page.goto(url)
    field("Nama dompet").fill("BCA contoh")
    field("Saldo awal (Rp)").fill("3.000.000")
    btn("Mulai mencatat").click()
    btn("Target tabungan").click()
    btn("Tambah target").click()
    field("Nama target").fill("Dana darurat")
    field("Target (Rp)").fill("5.000.000")
    btn("Simpan target").click()
    btn("Detail Dana darurat").click()
    for amount in ["1.000.000","500.000"]:
        btn("Tambah alokasi").click()
        field("Nominal (Rp)").fill(amount)
        btn("Konfirmasi alokasi").click()
        btn("Riwayat tabungan").wait_for()
    expect(txt("dari Rp5.000.000 · 30%")).to_be_visible()
    expect(txt("Sisa target Rp3.500.000")).to_be_visible()
    shot("target")
    btn("Tarik alokasi").click()
    field("Nominal (Rp)").fill("200.000")
    btn("Konfirmasi penarikan").click()
    btn("Riwayat tabungan").click()
    expect(txt("Penarikan · BCA contoh")).to_be_visible()
    page.wait_for_url("**/*history=1*")
    page.reload()
    expect(txt("Rp200.000")).to_be_visible()
    shot("riwayat-tabungan")
    page.goto(url)
    expect(txt("Dialokasikan Rp1.300.000 · Bebas Rp1.700.000")).to_be_visible()
    assert not errors, errors
    print(f"Perencanaan {width} px lulus.",flush=True)

if __name__ == "__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--url",default="http://localhost:3000")
    ap.add_argument("--screenshots",type=Path)
    ap.add_argument("--chromium",default="/usr/bin/chromium")
    args=ap.parse_args()
    if args.screenshots: args.screenshots.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=args.chromium,args=["--no-sandbox"])
        for width,height in [(390,844),(375,812)]:
            ctx=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=2)
            try: exercise(ctx,args.url.rstrip("/"),args.screenshots,width)
            finally: ctx.close()
        browser.close()
