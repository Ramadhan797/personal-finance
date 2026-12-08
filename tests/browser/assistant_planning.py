"""Simulasi pembelian pada Chromium produksi dengan buku sintetis dan sesi PIN."""
from playwright.sync_api import expect, sync_playwright


def exercise(browser):
    context = browser.new_context(viewport={"width": 390, "height": 844})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.clock.set_fixed_time("2028-02-28T17:00:00Z")

    def click(label):
        page.get_by_role("button", name=label, exact=True).filter(visible=True).click()

    def fill(label, value):
        page.get_by_label(label, exact=True).fill(value)

    def visible(label):
        expect(page.get_by_text(label, exact=True).filter(visible=True)).to_be_visible()

    def book():
        return page.evaluate("""() => new Promise((resolve,reject) => {
          const open = indexedDB.open('keuangan-pribadi');
          open.onerror = reject;
          open.onsuccess = () => {
            const db = open.result;
            const get = db.transaction('buku').objectStore('buku').get('lokal');
            get.onsuccess = () => { db.close(); resolve(get.result); };
            get.onerror = () => { db.close(); reject(get.error); };
          };
        })""")

    url = "http://localhost:3000"
    page.goto(url)
    fill("Nama dompet", "Tunai uji")
    fill("Saldo awal (Rp)", "1000000")
    click("Mulai mencatat")
    visible("Transaksi saya")
    page.goto(url + "/pin")
    fill("PIN baru", "125689")
    fill("Konfirmasi PIN baru", "125689")
    click("Simpan PIN")
    visible("PIN telah diaktifkan.")
    page.goto(url)
    fill("PIN", "125689")
    click("Buka buku")
    click("Asisten lokal")
    click("Simulasi keuangan")
    before = book()
    context.set_offline(True)
    click("Jenis simulasi")
    click("Kemampuan membeli")
    fill("Jumlah hari termasuk hari ini (1–92)", "2")
    fill("Harga pembelian (Rp)", "1.250.000")
    click("Hitung simulasi")
    visible("2028-02-29 – 2028-03-01 WIB")
    visible("Kekurangan dana")
    visible("Rp250.000")
    fill("Harga pembelian (Rp)", "350.000")
    expect(page.get_by_text("Kekurangan dana", exact=True)).to_have_count(0)
    click("Hitung simulasi")
    visible("Sisa setelah pembelian")
    visible("Rp650.000")
    assert book() == before
    page.evaluate("""() => {
      Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    visible("Memeriksa status PIN…")
    expect(page.get_by_text("Rp650.000", exact=True)).to_have_count(0)
    page.evaluate("""() => {
      Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    fill("PIN", "125689")
    click("Buka buku")
    visible("Asisten lokal")
    home = page.get_by_role("button", name="Asisten lokal", exact=True)
    if home.count():
        home.click()
    click("Simulasi keuangan")
    visible("Batas belanja harian")
    expect(page.get_by_text("Sisa setelah pembelian", exact=True)).to_have_count(0)
    assert book() == before
    assert not errors, errors
    context.close()
    print("Lulus: simulasi luring, edit harga, batas WIB, penguncian, dan snapshot utuh.")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
        try:
            exercise(browser)
        finally:
            browser.close()
