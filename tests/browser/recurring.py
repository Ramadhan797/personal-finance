"""Pengujian jadwal pada ekspor produksi, memakai profil sementara dan buku sintetis."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

def exercise(ctx,url,shots,width):
    page=ctx.new_page()
    page.clock.set_fixed_time("2024-01-31T05:00:00Z")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    btn=lambda name:page.get_by_role("button",name=name,exact=True)
    field=lambda name:page.get_by_role("textbox",name=name,exact=True)
    text=lambda name:page.get_by_text(name,exact=True).filter(visible=True).first
    def pick(label,name):
        btn(label).click()
        btn(name).click()
    def shot(name):
        if shots:
            page.evaluate("document.fonts.ready")
            page.screenshot(path=str(shots/f"{name}-{width}.png"))
    page.goto(url)
    field("Nama dompet").fill("BCA contoh")
    field("Saldo awal (Rp)").fill("3.000.000")
    btn("Mulai mencatat").click()
    btn("Transaksi berulang").click()
    btn("Langganan saya").click()
    btn("Tambah langganan").click()
    field("Nama jadwal").fill("Musik contoh")
    field("Nominal (Rp)").fill("54.000")
    pick("Dompet","BCA contoh")
    pick("Kategori","Hiburan")
    pick("Mode pencatatan","Catat otomatis")
    btn("Simpan jadwal").click()
    btn("Detail Musik contoh").wait_for()
    expect(text("Jatuh tempo berikutnya 2024-02-29")).to_be_visible()
    shot("langganan")
    btn("Detail Musik contoh").click()
    btn("Riwayat pembayaran terjadwal").click()
    expect(text("Dicatat otomatis · 2024-01-31")).to_be_visible()
    shot("riwayat")
    page.goto(url)
    expect(text("Saldo dompet Rp2.946.000")).to_be_visible()
    page.reload()
    expect(text("Saldo dompet Rp2.946.000")).to_be_visible()
    btn("Transaksi berulang").click()
    btn("Tambah jadwal").click()
    field("Nama jadwal").fill("Internet contoh")
    field("Nominal (Rp)").fill("350.000")
    pick("Dompet","BCA contoh")
    pick("Kategori","Internet dan Pulsa")
    btn("Simpan jadwal").click()
    btn("Detail Internet contoh").click()
    btn("Tinjau kejadian").click()
    field("Nominal aktual (Rp)").fill("345.000")
    btn("Konfirmasi pencatatan").click()
    expect(text("Dikonfirmasi manual · 2024-01-31")).to_be_visible()
    page.goto(url)
    expect(text("Saldo dompet Rp2.601.000")).to_be_visible()
    assert not errors,errors
    print(f"Jadwal dan langganan {width} px lulus.",flush=True)

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--url",default="http://localhost:3000")
    ap.add_argument("--chromium",default="/usr/bin/chromium")
    ap.add_argument("--screenshots",type=Path)
    args=ap.parse_args()
    if args.screenshots:args.screenshots.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=args.chromium,args=["--no-sandbox"])
        for w,h in [(390,844),(375,812)]:
            ctx=browser.new_context(viewport={"width":w,"height":h},device_scale_factor=2)
            try:exercise(ctx,args.url.rstrip("/"),args.screenshots,w)
            finally:ctx.close()
        browser.close()
