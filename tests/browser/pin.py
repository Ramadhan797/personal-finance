"""Satu alur PIN pada browser produksi dengan buku dan PIN sintetis."""
import argparse
import hashlib
from tempfile import TemporaryDirectory
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright, expect


def observe(ctx, errors, time):
    # Memantau pembukaan IndexedDB dari awal dokumen, termasuk sebelum frame pertama.
    ctx.add_init_script("""(() => {
      window.ledgerReads = 0;
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function(name, ...args) {
        if (name === 'keuangan-pribadi') window.ledgerReads++;
        return open.call(this, name, ...args);
      };
    })()""")
    page = ctx.new_page()
    page.clock.set_fixed_time(time)
    page.on("pageerror", lambda error: errors.append(str(error)))
    return page


def exercise(open_browser, url):
    errors = []
    ctx = open_browser()
    page = observe(ctx, errors, "2026-01-10T00:00:00Z")
    click = lambda label: page.get_by_role("button", name=label, exact=True).click()
    fill = lambda label, value: page.get_by_label(label, exact=True).fill(value)
    visible = lambda title: expect(page.get_by_text(title, exact=True)).to_be_visible()
    credential = lambda: page.evaluate("JSON.parse(localStorage.getItem('pratinjau.pin.v1'))")

    def wait_out_lock():
        due = credential()["until"]
        page.clock.set_fixed_time(datetime.fromtimestamp(due / 1000 + 1, tz=timezone.utc))

    def locked(path):
        page.goto(url + path)
        visible("Buka dengan PIN")
        assert page.evaluate("window.ledgerReads") == 0, path
        assert page.get_by_text("Dompet Uji PIN", exact=True).count() == 0
        expect(page.get_by_label("PIN", exact=True)).to_have_attribute("type", "password")

    def unlock(value):
        fill("PIN", value)
        click("Buka buku")

    page.goto(url)
    fill("Nama dompet", "Dompet Uji PIN")
    fill("Saldo awal (Rp)", "321.000")
    click("Mulai mencatat")
    visible("Saldo dompet Rp321.000")
    page.goto(url + "/profil")
    click("Keamanan PIN")
    visible("Simulasi PIN untuk pengujian browser. Gunakan PIN dan data contoh.")
    fill("PIN baru", "028591")
    fill("Konfirmasi PIN baru", "222222")
    click("Simpan PIN")
    visible("Konfirmasi PIN belum cocok.")
    assert credential() is None
    fill("PIN baru", "028591")
    fill("Konfirmasi PIN baru", "028591")
    click("Simpan PIN")
    visible("PIN telah diaktifkan.")
    record = credential()
    assert record["verifier"] == hashlib.pbkdf2_hmac(
        "sha256", b"028591", bytes.fromhex(record["salt"]), 600000
    ).hex()

    for path in ("/", "/transaksi?kind=transfer", "/kalender", "/pin", "/riwayat", "/cadangan", "/csv", "/pdf"):
        locked(path)
    for i in range(5):
        unlock("999999")
        expect(page.get_by_text("PIN salah.", exact=False)).to_be_visible()
        if i < 4:
            wait_out_lock()
    assert credential()["failures"] == 5
    clock = datetime.fromtimestamp(page.evaluate("Date.now()") / 1000, tz=timezone.utc)
    ctx.close()
    ctx = open_browser()
    page = observe(ctx, errors, clock)
    locked("/riwayat")
    assert credential()["failures"] == 5
    unlock("028591")
    expect(page.get_by_text("Coba lagi dalam", exact=False)).to_be_visible()
    assert page.evaluate("window.ledgerReads") == 0
    wait_out_lock()
    unlock("028591")
    visible("Riwayat transaksi")
    assert page.evaluate("window.ledgerReads") > 0

    locked("/pin")
    unlock("028591")
    click("Kunci sekarang")
    visible("Buka dengan PIN")
    unlock("028591")
    visible("Saldo dompet Rp321.000")

    def visibility(hidden):
        page.evaluate("""hidden => {
          Object.defineProperty(document,'visibilityState',{configurable:true,value:hidden?'hidden':'visible'});
          document.dispatchEvent(new Event('visibilitychange'));
        }""", hidden)

    visibility(True)
    visible("Memeriksa status PIN…")
    visibility(False)
    visible("Buka dengan PIN")
    unlock("028591")
    click("Profil")
    click("Keamanan PIN")
    click("Kunci setelah meninggalkan aplikasi")
    click("1 menit")
    expect(page.get_by_text("1 menit", exact=True)).to_be_visible()
    visibility(True)
    visible("Memeriksa status PIN…")
    visibility(False)
    visible("Saldo dompet Rp321.000")
    visibility(True)
    visible("Memeriksa status PIN…")
    later = datetime.fromtimestamp(page.evaluate("Date.now()") / 1000 + 61, tz=timezone.utc)
    page.clock.set_fixed_time(later)
    visibility(False)
    visible("Buka dengan PIN")
    unlock("028591")
    click("Profil")
    click("Keamanan PIN")
    click("Ubah PIN")
    fill("PIN saat ini", "028591")
    fill("PIN baru", "095127")
    fill("Konfirmasi PIN baru", "095127")
    click("Simpan PIN")
    visible("PIN berhasil diubah.")
    locked("/pin")
    unlock("028591")
    expect(page.get_by_text("PIN salah.", exact=False)).to_be_visible()
    wait_out_lock()
    unlock("095127")
    click("Nonaktifkan PIN")
    fill("PIN saat ini", "999999")
    click("Konfirmasi penonaktifan")
    expect(page.get_by_text("PIN salah.", exact=False)).to_be_visible()
    assert credential()
    wait_out_lock()
    fill("PIN saat ini", "095127")
    click("Konfirmasi penonaktifan")
    visible("PIN telah dinonaktifkan.")
    assert credential() is None
    page.goto(url)
    visible("Saldo dompet Rp321.000")

    # Simulasikan kredensial hilang dengan penanda aktif dan penyimpanan rusak.
    page.evaluate("localStorage.setItem('pratinjau.pin.aktif', '1')")
    page.goto(url + "/dompet")
    visible("Pemeriksa PIN tidak tersedia. Buku tetap terkunci.")
    click("Coba lagi")
    visible("Pemeriksa PIN tidak tersedia. Buku tetap terkunci.")
    assert page.evaluate("window.ledgerReads") == 0
    page.evaluate("localStorage.setItem('pratinjau.pin.v1', 'rusak')")
    page.reload()
    visible("Penyimpanan atau pemeriksaan PIN gagal. Coba lagi.")
    assert page.evaluate("window.ledgerReads") == 0
    ctx.close()
    assert not errors, errors
    print("Lulus: siklus PIN, blokir persisten, delapan tautan langsung, buku terjaga dan kegagalan tertutup.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--chromium", default="/usr/bin/chromium")
    args = parser.parse_args()
    with TemporaryDirectory() as profile, sync_playwright() as p:
        def open_browser():
            return p.chromium.launch_persistent_context(
                profile, executable_path=args.chromium, args=["--no-sandbox"],
                viewport={"width": 390, "height": 844}, headless=True
            )

        exercise(open_browser, args.url.rstrip("/"))
