"""Pemulihan browser dengan dua buku sintetis dan berkas terenkripsi sementara."""
import argparse
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

PHRASE = "Empat kata uji pemulihan 🔐"
PIN = "095712"


def click(page, name):
    page.get_by_role("button", name=name, exact=True).click()


def fill(page, name, value):
    page.get_by_label(name, exact=True).fill(value)


def visible(page, value):
    expect(page.get_by_text(value, exact=True)).to_be_visible()


def export_book(page, url, name, amount, path, protect=False):
    page.goto(url)
    fill(page, "Nama dompet", name)
    fill(page, "Saldo awal (Rp)", amount)
    click(page, "Mulai mencatat")
    click(page, "Profil")
    if protect:
        click(page, "Keamanan PIN")
        fill(page, "PIN baru", PIN)
        fill(page, "Konfirmasi PIN baru", PIN)
        click(page, "Simpan PIN")
        visible(page, "PIN telah diaktifkan.")
        click(page, "Kembali")
    click(page, "Cadangan terenkripsi")
    fill(page, "Frasa sandi cadangan", PHRASE)
    fill(page, "Ulangi frasa sandi", PHRASE)
    if protect:
        fill(page, "PIN saat ini", PIN)
    with page.expect_download() as download:
        click(page, "Buat dan ekspor cadangan")
    download.value.save_as(path)
    click(page, "Kembali")


def pick(page, path, safety=False):
    with page.expect_file_chooser() as chooser:
        click(page, "Pilih cadangan pengaman" if safety else "Pilih berkas .kpc")
    chooser.value.set_files(path)
    fill(page, "Frasa sandi berkas terpilih", PHRASE)
    click(page, "Verifikasi cadangan pengaman" if safety else "Periksa cadangan")


def read_book(page):
    return page.evaluate("""async () => new Promise(resolve => {
      const req=indexedDB.open('keuangan-pribadi',4);
      req.onsuccess=()=>{const db=req.result, tx=db.transaction('buku');
        const get=tx.objectStore('buku').get('lokal');
        tx.oncomplete=()=>{db.close();resolve(get.result);};};
    })""")


def exercise(browser, url, directory):
    source = directory / "sumber.kpc"
    safety = directory / "tujuan.kpc"
    first = browser.new_context()
    export_book(first.new_page(), url, "Dompet sumber", "350.000", source)
    first.close()
    ctx = browser.new_context(viewport={"width": 390, "height": 844})
    page = ctx.new_page()
    export_book(page, url, "Dompet tujuan", "100.000", safety, protect=True)
    original = read_book(page)
    click(page, "Pulihkan cadangan")
    pick(page, source)
    visible(page, "Pratinjau buku")
    click(page, "Batalkan pemulihan")
    assert read_book(page) == original
    assert page.evaluate("""() => navigator.locks.request('keuangan-pemulihan',
      {mode:'exclusive',ifAvailable:true},lock=>lock!==null)""")
    # Kembali dari pemulihan membuka rute awal.
    if not page.get_by_role("button", name="Pulihkan cadangan", exact=True).count():
        click(page, "Profil")
    click(page, "Pulihkan cadangan")
    pick(page, source)
    visible(page, "Pratinjau buku")
    assert page.get_by_role("button", name="Ganti buku dan pulihkan").count() == 0
    pick(page, source, safety=True)
    visible(page, "Salinan pengaman berbeda dari buku tujuan. Ekspor ulang revisi saat ini.")
    assert read_book(page) == original
    pick(page, safety, safety=True)
    other = ctx.new_page()
    other.goto(url)
    assert other.evaluate("""() => navigator.locks.request('keuangan-pemulihan',
      {mode:'shared',ifAvailable:true},lock=>lock===null)""")
    expect(page.get_by_role("button", name="Ganti buku dan pulihkan")).to_be_disabled()
    click(page, "Saya setuju mengganti seluruh buku")
    fill(page, "PIN saat ini", "999999")
    click(page, "Ganti buku dan pulihkan")
    expect(page.get_by_text("PIN salah.",exact=False)).to_be_visible()
    assert read_book(page) == original
    page.wait_for_timeout(1100)
    # Simulasikan transaksi IndexedDB dibatalkan sesudah put, sebelum commit.
    page.evaluate("""() => {
      const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(value,key){
        const r=put.call(this,value,key);
        if(key==='lokal'){IDBObjectStore.prototype.put=put;this.transaction.abort();}
        return r;
      };
    }""")
    fill(page, "PIN saat ini", PIN)
    click(page, "Ganti buku dan pulihkan")
    expect(page.get_by_role("alert")).to_be_visible()
    assert read_book(page) == original
    fill(page, "PIN saat ini", PIN)
    click(page, "Ganti buku dan pulihkan")
    page.get_by_text("Saldo dompet Rp350.000", exact=True).wait_for()
    updated = read_book(page)
    assert [w["name"] for w in updated["wallets"]] == ["Dompet sumber"]
    assert updated["revision"] == original["revision"] + 1
    page.reload()
    visible(page, "Buka dengan PIN")
    fill(page, "PIN", PIN)
    click(page, "Buka buku")
    visible(page, "Saldo dompet Rp350.000")
    ctx.close()
    # Jalur instalasi baru, sebelum membuat dompet.
    empty = browser.new_context()
    page = empty.new_page()
    page.goto(url)
    click(page, "Pulihkan cadangan")
    pick(page, source)
    click(page, "Saya setuju mengganti seluruh buku")
    click(page, "Ganti buku dan pulihkan")
    visible(page, "Saldo dompet Rp350.000")
    empty.close()
    print("Lulus: pratinjau, pengaman, PIN tujuan, reservasi lintas tab, rollback IndexedDB, penggantian dan onboarding.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    args = parser.parse_args()
    with TemporaryDirectory() as temp, sync_playwright() as p:
        browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
        try:
            exercise(browser,args.url,Path(temp))
        finally:
            browser.close()
