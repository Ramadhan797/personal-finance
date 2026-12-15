"""Alur anggaran pada ekspor produksi. IndexedDB lama dibuat dalam profil Chromium sementara."""
import argparse
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

def exercise(context, url, shots, width):
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)
    page.clock.set_fixed_time("2024-02-29T05:00:00Z")
    # Buka origin sebelum aplikasi berjalan untuk meniru buku browser Fase 3A.
    page.goto(url + "/metadata.json")
    page.evaluate("""async () => {
      const req = indexedDB.open('keuangan-pribadi',1);
      req.onupgradeneeded = () => req.result.createObjectStore('buku');
      const db = await new Promise((ok,bad)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>bad(req.error)});
      const base={archived:0,created_at:1,updated_at:1}, appearance={icon:'◆',color:'#E3B53C'};
      const wallet={...base,...appearance,id:'w',type:'bank',name:'Dompet contoh',opening:2000000};
      const cats=['Makanan','Bensin','Servis Motor'].map((name,i)=>({...base,...appearance,id:name,name,
        kind:'expense',parent_id:i===2?'Bensin':null,position:i}));
      const entries=cats.map((c,i)=>({...base,id:'e'+i,title:c.name+' contoh',kind:'expense',
        category_id:c.id,wallet_id:'w',target_id:null,amount:[650000,400000,50000][i],notes:'',
        occurred_at:Date.parse('2024-02-28T12:00:00+07:00')}));
      const tx=db.transaction('buku','readwrite');
      tx.objectStore('buku').put({revision:12,onboarded:true,categories:cats,wallets:[wallet],entries},'lokal');
      await new Promise((ok,bad)=>{tx.oncomplete=ok;tx.onabort=()=>bad(tx.error)});db.close();
    }""")
    page.goto(url)
    btn = lambda s: page.get_by_role("button", name=s, exact=True)
    field = lambda s: page.get_by_role("textbox", name=s, exact=True)
    text = lambda s: page.get_by_text(s,exact=True).filter(visible=True).first
    def shot(name):
        if shots:
            page.evaluate("document.fonts.ready")
            page.screenshot(path=str(shots/f"{name}-{width}.png"), animations="disabled")
    def create(name, amount, cat=None, capture=False, wallet=None):
        btn("Tambah anggaran").click()
        field("Nama anggaran").fill(name)
        field("Batas anggaran (Rp)").fill(amount)
        if cat:
            btn("Kategori pengeluaran").click()
            btn(cat).click()
        if wallet:
            btn("Cakupan dompet").click()
            btn(wallet).click()
        if capture: shot("tambah")
        btn("Simpan anggaran").click()
        page.wait_for_url("**/anggaran")
        expect(btn("Detail "+name)).to_be_visible()
    btn("Lihat anggaran").click()
    create("Makan bulanan","1.000.000","Makanan",True)
    create("Bahan bakar","500.000","Bensin")
    create("Servis","200.000","Bensin › Servis Motor")
    create("Dompet belanja","2.000.000",wallet="Dompet contoh")
    create("Belanja bulanan","1.600.000")
    expect(btn("Detail Servis")).to_contain_text("Rp50.000")
    expect(btn("Detail Dompet belanja")).to_contain_text("Rp1.100.000")
    page.goto(url)
    expect(text("dari Rp1.600.000")).to_be_visible()
    expect(text("Sisa Rp500.000")).to_be_visible()
    btn("Lihat anggaran").click()
    page.wait_for_url("**/anggaran")
    expect(text("Bahan bakar sudah mencapai ambang 90%.")).to_be_visible()
    page.reload()
    page.get_by_role("heading",name="Anggaran saya").wait_for()
    shot("anggaran")
    btn("Detail Bahan bakar").click()
    page.wait_for_url("**/anggaran-detail?**")
    expect(text("Sisa Rp50.000")).to_be_visible()
    meter = page.get_by_role("progressbar", name="Penggunaan anggaran Bahan bakar")
    expect(meter).to_have_attribute("aria-valuetext", "90%")
    shot("detail")
    btn("Transaksi periode ini").click()
    expect(text("2 transaksi")).to_be_visible()
    expect(text("Servis Motor contoh")).to_be_visible()
    btn("Kembali").click()
    btn("Ubah anggaran").click()
    field("Nama anggaran").wait_for()
    shot("ubah")
    # Dua editor dengan revisi yang sama: hanya commit pertama yang boleh tersimpan.
    second=context.new_page()
    second.clock.set_fixed_time("2024-02-29T08:00:00Z")
    second.goto(page.url)
    second.get_by_role("textbox",name="Nama anggaran",exact=True).fill("Bahan bakar harian")
    second.get_by_role("button",name="Simpan anggaran",exact=True).click()
    second.wait_for_url(url+"/")
    field("Nama anggaran").fill("Draf lama")
    btn("Simpan anggaran").click()
    expect(page.get_by_role("alert")).to_contain_text("berubah")
    second.close()
    page.goto(url+"/anggaran")
    expect(btn("Detail Bahan bakar harian")).to_be_visible()
    btn("Detail Bahan bakar harian").click()
    page.wait_for_url("**/anggaran-detail?**")
    # Berpindah bulan tanpa menjalankan pekerjaan latar.
    page.clock.set_fixed_time("2024-03-02T05:00:00Z")
    page.reload()
    expect(text("Sisa Rp500.000")).to_be_visible()
    btn("Ubah anggaran").click()
    field("Batas anggaran (Rp)").fill("700.000")
    btn("Simpan anggaran").click()
    expect(text("Sisa Rp700.000")).to_be_visible()
    btn("Riwayat anggaran").click()
    expect(text("Batas Rp500.000 · 90%")).to_be_visible()
    expect(text("Peringatan tercatat: 50%, 75%, 90%.")).to_be_visible()
    shot("riwayat")
    page.reload()
    expect(text("Rp450.000")).to_be_visible()
    btn("Kembali").click()
    # Setelah tautan langsung dimuat ulang, fallback kembali dapat menuju Beranda.
    page.goto(url+"/anggaran")
    btn("Detail Bahan bakar harian").click()
    btn("Arsipkan anggaran").click()
    btn("Pulihkan anggaran").wait_for()
    page.goto(url+"/anggaran")
    btn("Lihat arsip").click()
    btn("Detail Bahan bakar harian").click()
    btn("Pulihkan anggaran").click()
    btn("Ubah anggaran").wait_for()
    page.goto(url+"/anggaran")
    btn("Filter periode").click()
    btn("Harian").click()
    expect(text("Belum ada anggaran untuk pilihan ini.")).to_be_visible()
    assert not errors, errors
    print(f"Anggaran {width} px: migrasi IndexedDB, hitungan, konflik dua tab, riwayat, perpanjangan dan arsip lulus.",flush=True)

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--url",default="http://localhost:3000")
    ap.add_argument("--screenshots",type=Path)
    ap.add_argument("--chromium")
    args=ap.parse_args()
    if args.screenshots: args.screenshots.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=args.chromium,args=["--no-sandbox"])
        for width,height in [(390,844),(375,812)]:
            ctx=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=2)
            try: exercise(ctx,args.url.rstrip("/"),args.screenshots,width)
            finally: ctx.close()
        browser.close()
