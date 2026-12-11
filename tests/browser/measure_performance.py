"""Ukur navigasi produksi dengan buku sintetis pada profil browser sementara."""
import argparse
import json
from math import ceil
from statistics import median
from playwright.sync_api import sync_playwright

# Waktu halaman hingga frame berikutnya setelah konten siap.
PROBE = """
window.measurements = {};
const originalGet = IDBObjectStore.prototype.get;
IDBObjectStore.prototype.get = function(key) {
  const start = performance.now();
  const req = originalGet.call(this, key);
  if (this.name === 'buku' && key === 'lokal') {
    this.transaction.addEventListener('complete', () => {
      window.measurements.reads = (window.measurements.reads || 0) + 1;
      window.measurements.ledger = performance.now() - start;
    }, {once:true});
  }
  return req;
};
window.afterFrame = (ready) => new Promise(resolve => {
  function poll() {
    if (ready()) requestAnimationFrame(() => resolve(performance.now()));
    else requestAnimationFrame(poll);
  }
  requestAnimationFrame(poll);
});
window.homePaint = window.afterFrame(() => document.querySelector('[data-testid="home-scroll"]'));
"""
SEED = """async (size) => {
 const db = await new Promise(resolve => {
   const req = indexedDB.open('keuangan-pribadi', 4);
   req.onsuccess = () => resolve(req.result);
 });
 try {
   await new Promise((resolve,reject) => {
     const tx = db.transaction('buku','readwrite');
     const store = tx.objectStore('buku'), req = store.get('lokal');
     req.onsuccess = () => {
       const b = req.result, w = b.wallets[0].id;
       const cat = kind => b.categories.find(c => c.kind === kind).id;
       const epoch = Date.parse('2026-12-10T05:00:00Z');
       b.entries = Array.from({length:size}, (_,i) => {
         const kind = i % 4 === 0 ? 'income' : 'expense', t = epoch - i * 60000;
         return {id:'test-'+i, kind, wallet_id:w, target_id:null, category_id:cat(kind),
           title:'Uji #'+i, notes:'', amount:10000, occurred_at:t, created_at:t, updated_at:t, archived:0};
       });
       b.revision++;
       store.put(b,'lokal');
     };
     tx.oncomplete = resolve;
     tx.onabort = () => reject(tx.error);
   });
 } finally {db.close()}
}"""


def run(browser, url, size, samples, check_window):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    errors = []
    ctx.on("weberror", lambda e: errors.append(str(e.error)))
    ctx.add_init_script(PROBE)
    page = ctx.new_page()
    page.goto(url)
    page.get_by_label("Nama dompet", exact=True).fill("Bank Uji")
    page.get_by_role("button", name="Mulai mencatat").click()
    page.get_by_test_id("home-scroll").wait_for()
    page.evaluate(SEED, size)
    page.close()
    results = []
    for i in range(samples + 1):
        page = ctx.new_page()
        cdp = ctx.new_cdp_session(page)
        cdp.send("Network.enable")
        cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
        page.goto(url, wait_until="commit")
        startup = page.evaluate("window.homePaint")
        metrics = page.evaluate("window.measurements")
        assert metrics["reads"] == 1
        navigation = page.evaluate("""async () => {
          const button = [...document.querySelectorAll('[role=button],button')]
            .find(el => el.textContent === 'Lihat riwayat');
          const start = performance.now();
          button.click();
          return (await window.afterFrame(() => document.querySelector('input[aria-label="Cari transaksi"]')
            && [...document.querySelectorAll('[role=button],button')].some(e => e.textContent.includes('Uji #0')))) - start;
        }""")
        rows = page.evaluate("""[...document.querySelectorAll('[role=button],button')]
            .filter(e => e.textContent.includes('Uji #')).length""")
        if i:
            results.append(dict(startup=startup, ledger=metrics["ledger"], history=navigation, mounted=rows))
        if i == samples:
            assert page.get_by_text(f"{size} transaksi", exact=True).is_visible()
            if check_window:
                assert rows < 100
                search = page.get_by_label("Cari transaksi")
                # Lewati jendela pertama, lalu cari transaksi tertua pada seluruh buku.
                scroll = """(el, pos) => {
                  let p = el.parentElement;
                  while (p && !['auto','scroll'].includes(getComputedStyle(p).overflowY))
                    p = p.parentElement;
                  p.scrollTop = pos;
                }"""
                search.evaluate(scroll, 2000)
                page.get_by_text("Uji #30", exact=True).wait_for()
                search.evaluate(scroll, 0)
                last_title = f"Uji #{size-1}"
                search.fill(last_title)
                assert page.get_by_text("1 transaksi", exact=True).is_visible()
                last = page.get_by_text(last_title, exact=True)
                last.click()
                page.wait_for_url("**/detail?id=test-*")
        page.close()
    ctx.close()
    assert not errors, errors
    def stats(values):
        return [round(median(values), 2), round(sorted(values)[ceil(0.95 * len(values))-1], 2)]
    return {key: stats([row[key] for row in results]) for key in results[0]}


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--url", default="http://localhost:3000")
    p.add_argument("--chromium", default="/usr/bin/chromium")
    p.add_argument("--samples", type=int, default=9)
    p.add_argument("--sizes", type=int, nargs="+", default=[1000, 10000])
    p.add_argument("--check-window", action="store_true")
    args = p.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, args=["--no-sandbox"])
        for count in args.sizes:
            print(json.dumps({"size":count, **run(browser, args.url, count, args.samples, args.check_window)}), flush=True)
        browser.close()
