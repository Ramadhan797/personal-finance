"""Unduh dan periksa cadangan sintetis. Tidak menggunakan profil pengguna."""
import argparse
import base64
import hashlib
import json
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from playwright.sync_api import sync_playwright, expect


def exercise(browser, url):
    page = browser.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
    field = lambda name: page.get_by_label(name, exact=True)
    click = lambda name: page.get_by_role("button", name=name, exact=True).click()
    phrase = "Empat kata uji browser 🔐"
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
    click("Cadangan terenkripsi")
    downloads = []
    page.on("download", lambda item: downloads.append(item))
    def prepare(pin):
        field("Frasa sandi cadangan").fill(phrase)
        field("Ulangi frasa sandi").fill(phrase)
        field("PIN saat ini").fill(pin)
    prepare("999999")
    click("Buat dan ekspor cadangan")
    expect(page.get_by_text("PIN salah.", exact=False)).to_be_visible()
    assert not downloads
    page.wait_for_timeout(1100)
    prepare("012345")
    with page.expect_download() as event:
        click("Buat dan ekspor cadangan")
    item = event.value
    assert item.suggested_filename.endswith(".kpc")
    data = json.loads(item.path().read_text())
    header = json.loads(data["header"])
    key = hashlib.pbkdf2_hmac("sha256", phrase.encode(), bytes.fromhex(header["salt"]), header["iterations"], 32)
    book = json.loads(AESGCM(key).decrypt(bytes.fromhex(header["nonce"]), base64.b64decode(data["ciphertext"]), data["header"].encode()))
    assert book["wallets"][0]["name"] == "Dompet sintetis"
    assert book["wallets"][0]["opening"] == 123000
    assert "pin" not in book
    # Tahan KDF untuk menguji perpindahan ke latar belakang pada saat yang deterministik.
    page.evaluate("""() => {
      const derive = SubtleCrypto.prototype.deriveKey;
      SubtleCrypto.prototype.deriveKey = async function(...args) {
        await new Promise(r => window.continueKdf = r);
        return derive.apply(this,args);
      };
    }""")
    prepare("012345")
    click("Buat dan ekspor cadangan")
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
    assert len(downloads) == 1
    page.close()
    print("Unduhan Chromium, PIN baru, dekripsi independen dan pembatalan saat terkunci lulus.")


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
