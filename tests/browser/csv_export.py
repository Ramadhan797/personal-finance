"""Unduh dan periksa CSV sintetis. Tidak menggunakan profil pengguna."""
import argparse
import csv
from playwright.sync_api import sync_playwright, expect


def exercise(browser, url):
    page = browser.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
    field = lambda name: page.get_by_label(name, exact=True)
    click = lambda name: page.get_by_role("button", name=name, exact=True).click()
    page.goto(url)
    field("Nama dompet").fill("Dompet sintetis")
    field("Saldo awal (Rp)").fill("123.000")
    click("Mulai mencatat")
    click("Profil")
    click("Keamanan PIN")
    field("PIN baru").fill("012345")
    field("Konfirmasi PIN baru").fill("012345")
    click("Simpan PIN")
    expect(page.get_by_text("PIN telah diaktifkan.", exact=True)).to_be_visible()
    click("Kembali")
    click("Ekspor laporan CSV")
    click("Laporan")
    click("Ringkasan dompet")
    downloads = []
    page.on("download", lambda item: downloads.append(item))

    def prepare(pin):
        field("PIN saat ini").fill(pin)

    prepare("999999")
    click("Unduh atau bagikan CSV")
    expect(page.get_by_text("PIN salah.", exact=False)).to_be_visible()
    assert not downloads
    page.wait_for_timeout(1100)
    prepare("012345")
    with page.expect_download() as event:
        click("Unduh atau bagikan CSV")
    item = event.value
    assert item.suggested_filename.endswith(".csv")
    raw = item.path().read_bytes()
    assert raw.startswith(b"\xef\xbb\xbf")
    rows = list(csv.reader(raw.decode("utf-8-sig").splitlines()))
    assert rows[1] == ["Dompet sintetis", "Aktif", "123000", "123000"]
    # Tahan KDF untuk menguji perpindahan ke latar belakang pada saat yang deterministik.
    page.evaluate("""() => {
      const derive = SubtleCrypto.prototype.deriveBits;
      SubtleCrypto.prototype.deriveBits = async function(...args) {
        await new Promise(r => window.continueKdf = r);
        return derive.apply(this,args);
      };
    }""")
    prepare("012345")
    click("Unduh atau bagikan CSV")
    page.wait_for_function("typeof window.continueKdf === 'function'")
    page.evaluate("""() => {
      Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      window.continueKdf();
    }""")
    expect(page.get_by_text("Memeriksa status PIN…", exact=True)).to_be_visible()
    page.evaluate("""() => {
      Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    expect(page.get_by_text("Buka dengan PIN", exact=True)).to_be_visible()
    # Tunggu verifikasi sebelumnya meninggalkan kunci PIN sebelum memeriksa unduhan.
    page.evaluate("() => navigator.locks.request('pratinjau.pin.v1', () => {})")
    assert len(downloads) == 1
    page.close()
    print("Unduhan Chromium, PIN baru, isi CSV dan pembatalan saat terkunci lulus.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
        try:
            exercise(browser, args.url)
        finally:
            browser.close()
