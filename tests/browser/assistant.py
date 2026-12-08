"""Uji transaksi asisten di Chromium dengan buku dan PIN sintetis."""
import argparse
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def exercise(browser, url, screenshot):
    context = browser.new_context(viewport={"width": 390, "height": 844})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    def button(name):
        return page.get_by_role("button", name=name, exact=True).filter(visible=True)
    def textbox(label):
        return page.get_by_role("textbox", name=label, exact=True).filter(visible=True)
    def click(label):
        button(label).click()
    def select(label, value):
        click(label)
        if label == "Kategori" and textbox("Cari pilihan").count():
            textbox("Cari pilihan").fill(value)
        click(value)
    def visible(text):
        expect(page.get_by_text(text, exact=True).filter(visible=True)).to_be_visible()
    def entries():
        return page.evaluate("""() => new Promise((resolve,reject) => {
          const req = indexedDB.open('keuangan-pribadi');
          req.onerror = reject;
          req.onsuccess = () => {
            const db = req.result;
            const read = db.transaction('buku').objectStore('buku').get('lokal');
            read.onsuccess = () => { db.close(); resolve(read.result.entries); };
            read.onerror = () => { db.close(); reject(read.error); };
          };
        })""")
    def draft(text):
        textbox("Ceritakan transaksi").fill(text)
        click("Buat draf")
        visible("Tinjau draf")
        visible("Sumber · Aturan luring")
    def save():
        click("Konfirmasi dan simpan")
        visible("Transaksi tersimpan.")
    page.goto(url)
    page.clock.set_fixed_time("2026-12-07T17:30:00Z")
    textbox("Nama dompet").fill("BCA")
    textbox("Saldo awal (Rp)").fill("1000000")
    click("Mulai mencatat")
    click("Dompet")
    click("Tambah dompet")
    textbox("Nama dompet").fill("Tunai")
    click("Simpan dompet")
    page.wait_for_url("**/dompet")
    page.goto(url)
    click("Asisten lokal")
    click("Beli kopi 25rb kemarin")
    expect(textbox("Ceritakan transaksi")).to_have_value("Beli kopi 25rb kemarin")
    draft("Beli kopi 25rb atau 50rb")
    expect(button("Konfirmasi dan simpan")).to_be_disabled()
    expect(textbox("Nominal (Rp)")).to_have_value("")
    assert not entries()
    click("Buang draf")
    expect(page.get_by_text("Tinjau draf", exact=True)).to_have_count(0)
    assert not entries()

    draft("Beli kopi 25rb pakai BCA kategori Makanan kemarin")
    expect(textbox("Nominal (Rp)")).to_have_value("25000")
    expect(textbox("Tanggal WIB (YYYY-MM-DD)")).to_have_value("2026-12-07")
    assert not entries()
    textbox("Nominal (Rp)").fill("27.000")
    textbox("Judul transaksi").fill("Kopi uji")
    if screenshot:
        textbox("Judul transaksi").blur()
        page.get_by_role("heading", name="Tinjau draf").evaluate("(el) => el.scrollIntoView({block: 'start'})")
        page.evaluate("document.fonts.ready")
        page.screenshot(path=screenshot, animations="disabled")
    button("Konfirmasi dan simpan").evaluate("(el) => { el.click(); el.click(); }")
    visible("Transaksi tersimpan.")
    assert [(e['title'],e['amount']) for e in entries()] == [("Kopi uji",27000)]

    draft("Terima gaji 1,5 juta hari ini")
    select("Dompet","BCA")
    select("Kategori","Gaji")
    save()
    draft("TF 100k dari BCA ke Tunai hari ini")
    expect(button("Dompet asal")).to_contain_text("BCA")
    expect(button("Dompet tujuan")).to_contain_text("Tunai")
    save()
    assert [(e['kind'],e['amount']) for e in entries()] == [
        ('expense',27000),('income',1500000),('transfer',100000)
    ]

    draft("Beli 30k pakai BCA kategori Makanan hari ini")
    other = context.new_page()
    other.goto(url + "/dompet-form")
    other.get_by_label("Nama dompet", exact=True).fill("Dompet uji perubahan")
    other.get_by_role("button", name="Simpan dompet", exact=True).click()
    other.wait_for_url("**/")
    other.close()
    click("Konfirmasi dan simpan")
    expect(page.get_by_text("Data berubah.", exact=False)).to_be_visible()
    expect(button("Konfirmasi dan simpan")).to_be_disabled()
    assert len(entries()) == 3

    page.goto(url + "/pin")
    page.get_by_label("PIN baru", exact=True).fill("125689")
    page.get_by_label("Konfirmasi PIN baru", exact=True).fill("125689")
    click("Simpan PIN")
    visible("PIN telah diaktifkan.")
    page.goto(url + "/asisten")
    visible("Buka dengan PIN")
    def unlock():
        page.get_by_label("PIN", exact=True).fill("125689")
        click("Buka buku")
        visible("Asisten lokal")
    unlock()
    draft("Beli 30k pakai BCA kategori Makanan hari ini")
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        const result = put.apply(this,args);
        if (this.name === 'buku') {
          IDBObjectStore.prototype.put = put;
          Object.defineProperty(document, 'visibilityState', {value:'hidden', configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        }
        return result;
      };
    }""")
    click("Konfirmasi dan simpan")
    visible("Memeriksa status PIN…")
    page.evaluate("""() => {
      Object.defineProperty(document, 'visibilityState', {value:'visible', configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    visible("Buka dengan PIN")
    unlock()
    if button("Asisten lokal").count():
        click("Asisten lokal")
    expect(textbox("Ceritakan transaksi")).to_have_value("")
    expect(page.get_by_text("Tinjau draf", exact=True)).to_have_count(0)
    assert len(entries()) == 3
    assert not errors, errors
    context.close()
    print("Lulus: draf, edit, konfirmasi, kirim ganda, rollback IndexedDB saat terkunci, dan pembersihan sesi.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--screenshot", type=Path)
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
        try:
            exercise(browser, args.url, args.screenshot)
        finally:
            browser.close()
