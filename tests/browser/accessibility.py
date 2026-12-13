"""Audit Chromium pada ekspor produksi dengan buku dan profil browser sementara."""
import argparse
import re
from playwright.sync_api import expect, sync_playwright
from measure_performance import SEED


# Perbesar font CSS sebesar 200% tanpa memperbesar ukuran viewport.
# Dynamic Type dan keyboard layar iOS diuji secara terpisah pada perangkat.
SCALE_TEXT = """() => {
  document.getElementById('audit-large-text')?.remove();
  const rules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]);
  const style = document.createElement('style');
  style.id = 'audit-large-text';
  style.textContent = rules.filter(rule => rule.style && rule.selectorText)
    .map(({style, selectorText}) => {
      const larger = ['font-size', 'line-height'].flatMap(prop => {
        const size = style.getPropertyValue(prop);
        return size.endsWith('px') ? [prop+':'+parseFloat(size)*2+'px !important'] : [];
      });
      return larger.length ? selectorText+'{'+larger.join(';')+'}' : '';
    }).join(' ');
  document.head.append(style);
}"""


def target(button):
    expect(button).to_be_visible()
    rect = button.bounding_box()
    assert rect["width"] >= 43.99 and rect["height"] >= 43.99, rect


def exercise(browser, origin, width, height, large):
    page = browser.new_page(viewport={"width": width, "height": height})
    preference = "reduce" if large else "no-preference"
    cdp = page.context.new_cdp_session(page)
    cdp.send("Emulation.setEmulatedMedia", {"features": [
        {"name": "prefers-reduced-motion", "value": preference},
        {"name": "prefers-reduced-transparency", "value": preference},
    ]})
    assert page.evaluate(
        "(p) => ['motion','transparency'].every(key => matchMedia('(prefers-reduced-' + key + ': ' + p + ')').matches)",
        preference,
    )
    page.set_default_timeout(8500)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.clock.install(time="2026-12-10T06:00:00Z")

    def button(label):
        return page.get_by_role("button", name=label, exact=True)

    def text(label):
        return page.get_by_text(label, exact=True).filter(visible=True).first

    def scale():
        if large:
            page.evaluate(SCALE_TEXT)
        assert page.evaluate("document.documentElement.scrollWidth") == width

    def fits(item):
        expect(item).to_be_visible()
        assert item.evaluate("""el => {
          const box = el.getBoundingClientRect();
          return box.left >= 0 && box.right <= innerWidth + 1 &&
            el.scrollWidth <= el.clientWidth + 2 && el.scrollHeight <= el.clientHeight + 2;
        }"""), item.text_content()

    page.goto(origin)
    page.get_by_label("Nama dompet", exact=True).fill("Bank Uji")
    page.get_by_label("Saldo awal (Rp)", exact=True).fill("123456789012345")
    button("Mulai mencatat").click()
    page.get_by_test_id("home-scroll").wait_for()
    page.evaluate(SEED, 1000)
    page.reload()
    balance = page.get_by_test_id("home-balance")
    scale()
    expect(balance).to_have_text("Rp123.456.784.012.345")
    fits(balance)
    ring = page.locator('[aria-label="Makanan, 100% dari total pengeluaran"]')
    fits(ring.get_by_text("100%", exact=True))
    nav = page.get_by_test_id("primary-navigation").filter(visible=True)
    expect(nav.get_by_role("button", name="Beranda")).to_have_attribute("aria-current", "page")
    for label in ["Beranda", "Dompet", "Statistik", "Profil"]:
        item = nav.get_by_role("button", name=label, exact=True)
        target(item)
        caption = item.get_by_text(label, exact=True)
        fits(caption)
        assert caption.evaluate("""el => {
          const rgb = value => value.match(/[0-9.]+/g).slice(0,3).map(Number);
          const luma = value => rgb(value).map(n => n / 255)
            .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4)
            .reduce((sum, n, i) => sum + n * [.2126,.7152,.0722][i], 0);
          const fg = luma(getComputedStyle(el).color);
          const bg = getComputedStyle(el.parentElement).backgroundColor;
          const floor = luma(bg === 'rgba(0, 0, 0, 0)'
            ? getComputedStyle(el.parentElement.parentElement).backgroundColor : bg);
          return (Math.max(fg,floor)+.05)/(Math.min(fg,floor)+.05) >= 4.5;
        }""")
    assert nav.evaluate("""el => {
      const style=getComputedStyle(el.firstElementChild);
      return style.backdropFilter === 'none' && ['rgb(255, 255, 255)', 'rgb(32, 32, 37)'].includes(style.backgroundColor);
    }""")

    button("Tambah transaksi").click()
    pick = button("Kategori")
    pick.focus()
    scale()
    page.keyboard.press("Enter")
    dialog = page.get_by_role("dialog", name="Kategori", exact=True)
    expect(dialog).to_be_visible()
    expect(dialog.get_by_role("button", name="Tutup")).to_be_focused()
    page.keyboard.press("Tab")
    expect(dialog.get_by_role("textbox", name="Cari pilihan")).to_be_focused()
    page.keyboard.type("Makanan")
    page.keyboard.press("Tab")
    expect(dialog.get_by_role("button", name="Makanan", exact=True)).to_be_focused()
    page.keyboard.press("Enter")
    expect(pick).to_be_focused()
    expect(pick).to_have_accessible_description("Makanan")
    page.keyboard.press("Enter")
    expect(dialog.get_by_role("button", name="Makanan", exact=True)).to_have_attribute("aria-pressed", "true")
    page.keyboard.press("Escape")
    expect(pick).to_be_focused()
    target(button("Simpan transaksi"))
    button("Kembali").click()

    button("Lihat riwayat").click()
    search = page.get_by_label("Cari transaksi", exact=True)
    expect(search).to_be_visible()
    scale()
    expect(search.locator("xpath=../../..").get_by_text("1000 transaksi")).to_have_attribute("aria-live", "polite")
    rows = page.get_by_role("button", name=re.compile(r"^Uji #\d+,"))
    assert rows.count() < 100
    first = rows.first
    expect(first).to_have_accessible_name("Uji #0, Pemasukan, Rp10.000, 10 Des 2026")
    target(first)
    first.focus()
    # Tab memindahkan fokus ke transaksi berikutnya melewati batch render awal.
    for index in range(1, 32):
        page.wait_for_timeout(85)  # Beri waktu browser menggeser viewport dan memasang batch berikutnya.
        page.keyboard.press("Tab")
        expect(page.get_by_role("button", name=f"Uji #{index},", exact=False)).to_be_focused()
    search.fill("Uji #999")
    expect(text("1 transaksi")).to_be_visible()
    expect(rows).to_have_count(1)
    rows.first.click()
    page.wait_for_url("**/detail?id=test-999")
    button("Kembali").click()
    button("Kembali").click()

    nav.get_by_role("button", name="Statistik", exact=True).click()
    expect(page.get_by_role("heading", name="Tren pengeluaran")).to_be_attached()
    scale()
    fits(text("Rp7.500.000"))
    expect(button("Harian")).to_have_attribute("aria-pressed", "true")
    button("Bulanan").focus()
    page.keyboard.press("Enter")
    expect(button("Bulanan")).to_have_attribute("aria-pressed", "true")
    category = page.get_by_role("button", name="Makanan 100%", exact=False)
    target(category)
    category.focus()
    page.keyboard.press("Enter")
    expect(text("750 transaksi")).to_be_visible()
    button("Kembali").click()

    expect(page).to_have_url(origin + "/statistik")
    page.goto(origin + "/kalender")
    today = page.get_by_role("button", name="2026-12-10 · 0 agenda", exact=True)
    expect(today).to_have_attribute("aria-pressed", "true")
    scale()
    target(today)
    today.focus()
    page.keyboard.press("Tab")
    expect(page.get_by_role("button", name="2026-12-11 · 0 agenda", exact=True)).to_be_focused()
    assert not errors, errors
    page.close()
    print(f"Lulus {width} × {height}, teks {200 if large else 100}%.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--widths", nargs="+", type=int, default=[320, 375, 390, 430])
    args = parser.parse_args()
    heights = {320: 568, 375: 812, 390: 844, 430: 932}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
        for width in args.widths:
            for large in [False, True]:
                exercise(browser, args.url, width, heights[width], large)
        browser.close()
