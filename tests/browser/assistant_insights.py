"""Uji Chromium untuk pertanyaan keuangan tanpa penulisan transaksi."""
import argparse
from playwright.sync_api import expect, sync_playwright


def exercise(browser, url):
    context = browser.new_context(viewport={"width": 390, "height": 844})
    page = context.new_page()
    page.clock.set_fixed_time("2026-12-07T17:30:00Z")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def click(label):
        page.get_by_role("button", name=label, exact=True).filter(visible=True).click()

    def fill(label, value):
        page.get_by_label(label, exact=True).fill(value)

    def visible(text):
        expect(page.get_by_text(text, exact=True).filter(visible=True)).to_be_visible()

    def snapshot():
        return page.evaluate("""() => new Promise((resolve,reject) => {
          const open=indexedDB.open('keuangan-pribadi');
          open.onerror=reject;
          open.onsuccess=()=>{
            const db=open.result;
            const read=db.transaction('buku').objectStore('buku').get('lokal');
            read.onsuccess=()=>{db.close();resolve(read.result);};
            read.onerror=()=>{db.close();reject(read.error);};
          };
        })""")

    def ask(question):
        fill("Pertanyaan keuangan", question)
        click("Tanya buku")

    page.goto(url)
    fill("Nama dompet", "BCA")
    fill("Saldo awal (Rp)", "1000000")
    click("Mulai mencatat")
    click("Asisten lokal")
    fill("Ceritakan transaksi", "Beli 25rb pakai BCA kategori Makanan hari ini")
    click("Buat draf")
    click("Konfirmasi dan simpan")
    visible("Transaksi tersimpan.")
    before = snapshot()
    click("Mode tanya keuangan")
    ask("Berapa pengeluaran hari ini dompet BCA kategori Makanan?")
    visible("Pengeluaran tercatat")
    visible("2026-12-08 – 2026-12-08 WIB · Dompet BCA · Kategori Makanan")
    expect(page.get_by_text("Rp25.000", exact=True).filter(visible=True)).to_have_count(2)
    expect(page.get_by_role("button", name="Konfirmasi dan simpan")).to_have_count(0)
    ask("Saldo dan pemasukan?")
    expect(page.get_by_text("Pilih satu topik", exact=False)).to_be_visible()
    ask("Tagihan besok")
    visible("Proyeksi tagihan")
    visible("Belum ada data yang cocok.")
    assert snapshot() == before

    page.goto(url + "/pin")
    fill("PIN baru", "125689")
    fill("Konfirmasi PIN baru", "125689")
    click("Simpan PIN")
    visible("PIN telah diaktifkan.")
    page.goto(url + "/asisten")

    def unlock():
        visible("Buka dengan PIN")
        fill("PIN", "125689")
        click("Buka buku")
        visible("Asisten lokal")

    unlock()
    click("Mode tanya keuangan")
    ask("Saldo dompet BCA")
    visible("Saldo dompet saat ini")
    visible("Rp975.000")
    page.evaluate("""() => {
      Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    visible("Memeriksa status PIN…")
    expect(page.get_by_text("Rp975.000", exact=True)).to_have_count(0)
    page.evaluate("""() => {
      Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    unlock()
    home_button = page.get_by_role("button", name="Asisten lokal", exact=True)
    if home_button.count():
        home_button.click()
    click("Mode tanya keuangan")
    expect(page.get_by_label("Pertanyaan keuangan", exact=True)).to_have_value("")
    expect(page.get_by_text("Saldo dompet saat ini", exact=True)).to_have_count(0)
    assert snapshot() == before
    assert not errors, errors
    context.close()
    print("Lulus: jawaban WIB, kategori, klarifikasi, proyeksi kosong, sesi terkunci dan snapshot tetap sama.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
        try:
            exercise(browser, args.url)
        finally:
            browser.close()
