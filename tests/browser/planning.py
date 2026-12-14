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
    expect(page.get_by_text("Dialokasikan", exact=False).filter(has_text="Rp1.300.000")).to_be_visible()
    expect(page.get_by_text("Bebas", exact=False).filter(has_text="Rp1.700.000")).to_be_visible()
    btn("Utang & piutang").click()
    btn("Tambah utang").click()
    field("Judul").fill("Pinjaman contoh")
    field("Nama pemberi pinjaman").fill("Kreditur contoh")
    field("Pokok awal (Rp)").fill("1.000.000")
    btn("Simpan catatan").click()
    btn("Detail Pinjaman contoh").click()
    expect(txt("Catatan lama tanpa mutasi pencairan.")).to_be_visible()
    btn("Catat pembayaran").click()
    btn("Dompet pembayaran").click()
    btn("BCA contoh").click()
    field("Pokok dibayar (Rp)").fill("100.000")
    field("Bunga (Rp)").fill("25.000")
    btn("Kategori bunga dan biaya").click()
    btn("Makanan").click()
    btn("Tinjau pembayaran").click()
    btn("Konfirmasi pembayaran").click()
    expect(txt("Rp900.000")).to_be_visible()
    shot("utang")
    btn("Riwayat pembayaran").click()
    expect(txt("Bunga Rp25.000 · Biaya Rp0")).to_be_visible()
    shot("riwayat-pembayaran")
    btn("Edit pembayaran").click()
    page.wait_for_url("**/pembayaran?**")
    other=context.new_page()
    other.goto(page.url)
    other.get_by_role("textbox",name="Pokok dibayar (Rp)",exact=True).fill("200.000")
    other.get_by_role("button",name="Tinjau pembayaran",exact=True).click()
    other.get_by_role("button",name="Konfirmasi pembayaran",exact=True).click()
    other.wait_for_url(url+"/")
    field("Pokok dibayar (Rp)").fill("300.000")
    btn("Tinjau pembayaran").click()
    btn("Konfirmasi pembayaran").click()
    expect(page.get_by_role("alert")).to_contain_text("berubah")
    other.close()
    page.goto(url+"/kewajiban")
    btn("Detail Pinjaman contoh").click()
    expect(txt("Rp800.000")).to_be_visible()
    btn("Riwayat pembayaran").click()
    btn("Batalkan pembayaran").click()
    btn("Ya, batalkan pembayaran").click()
    expect(page.get_by_text("Dibatalkan",exact=False).filter(visible=True)).to_be_visible()
    page.goto(url+"/kewajiban")
    btn("Tambah piutang").click()
    field("Judul").fill("Piutang contoh")
    field("Nama peminjam").fill("Peminjam contoh")
    field("Pokok awal (Rp)").fill("750.000")
    btn("Pencairan pokok").click()
    btn("Salurkan dari BCA contoh").click()
    btn("Simpan catatan").click()
    btn("Konfirmasi pencairan").click()
    btn("Detail Piutang contoh").click()
    for amount in ["250.000","100.000"]:
        btn("Catat pembayaran").click()
        btn("Dompet pembayaran").click()
        btn("BCA contoh").click()
        field("Pokok dibayar (Rp)").fill(amount)
        if amount=="100.000": shot("pembayaran")
        btn("Tinjau pembayaran").click()
        btn("Konfirmasi pembayaran").click()
        btn("Riwayat pembayaran").wait_for()
    expect(txt("Rp400.000")).to_be_visible()
    page.wait_for_url("**/kewajiban-detail?**")
    page.reload()
    expect(txt("Rp400.000")).to_be_visible()
    shot("piutang")
    page.goto(url)
    expect(txt("Saldo dompet Rp2.600.000")).to_be_visible()
    expect(txt("Utang Rp1.000.000 · Piutang Rp400.000")).to_be_visible()
    page.goto(url+"/riwayat")
    expect(txt("Penyaluran piutang · Piutang contoh")).to_be_visible()
    assert not errors, errors
    print(f"Perencanaan {width} px lulus.",flush=True)

def upgrade(context,url,previous=2):
    page=context.new_page()
    page.goto(url+"/metadata.json")
    original=page.evaluate("""async version => {
      const r=indexedDB.open('keuangan-pribadi',version);
      r.onupgradeneeded=()=>r.result.createObjectStore('buku');
      const db=await new Promise((ok,bad)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)});
      const base={archived:0,created_at:1,updated_at:1};
      const book={revision:17,onboarded:true,wallets:[{...base,id:'w',name:'Dompet migrasi',type:'bank',opening:1000,icon:'◆',color:'#E3B53C'}],
        categories:[{...base,id:'c',name:'Contoh',kind:'expense',parent_id:null,position:0,icon:'◆',color:'#E3B53C'}],
        entries:[{...base,id:'e',title:'Pengeluaran lama',wallet_id:'w',category_id:'c',target_id:null,kind:'expense',amount:100,occurred_at:1,notes:''}],
        budgets:[{id:'b',name:'Anggaran lama',updated_at:1,archived:1}],
        budget_rules:[{id:'r',budget_id:'b',start:0,until:86400000,cadence:'day',days:1,amount:100,category_id:'c',wallet_id:'w',renew:0,warnings:15}],
        budget_alerts:[{id:'a',budget_id:'b',start:0,threshold:100}]};
      if(version===3)Object.assign(book,{
        goals:[{...base,id:'g',name:'Target lama',target:5000,due:null,description:'',icon:'◆',color:'#E3B53C',priority:'normal',wallet_id:'w'}],
        allocations:[{id:'a',goal_id:'g',wallet_id:'w',delta:100,created_at:1}],
        obligations:[{...base,id:'d',kind:'debt',title:'Utang lama',party:'Contoh',principal:1000,opened:'2024-01-01',due:null,notes:'',installment:0,wallet_id:null}],
        payments:[{...base,id:'p',obligation_id:'d',wallet_id:'w',paid:'2024-01-31',principal:100,interest:0,fee:0,entry_id:null}]});
      const tx=db.transaction('buku','readwrite');tx.objectStore('buku').put(book,'lokal');
      await new Promise((ok,bad)=>{tx.oncomplete=ok;tx.onabort=()=>bad(tx.error)});db.close();return book;
    }""",previous)
    page.goto(url)
    expect(page.get_by_text("Saldo dompet Rp800" if previous==3 else "Saldo dompet Rp900",exact=True)).to_be_visible()
    version,upgraded=page.evaluate("""async()=>{const req=indexedDB.open('keuangan-pribadi');
      const db=await new Promise(ok=>req.onsuccess=()=>ok(req.result));
      const r=db.transaction('buku').objectStore('buku').get('lokal');
      const data=await new Promise(ok=>r.onsuccess=()=>ok(r.result));db.close();return [db.version,data];}""")
    assert version==4
    assert upgraded=={"schedules":[],"schedule_rules":[],"occurrences":[],"goals":[],"allocations":[],"obligations":[],"payments":[],**original}
    print(f"Migrasi IndexedDB v{previous} terisi ke v4 lulus.",flush=True)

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
        for version in [2,3]:
            ctx=browser.new_context()
            try: upgrade(ctx,args.url.rstrip("/"),version)
            finally: ctx.close()
        browser.close()
