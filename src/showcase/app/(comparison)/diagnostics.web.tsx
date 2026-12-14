import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Button as ProductionButton } from '../../../components/controls';
import { HomeIcon } from '../../../components/HomeIcon';
import { HomeRow } from '../../../components/HomeRows';
import { colors } from '../../../design/theme';
import { formatRupiah as rp } from '../../../utils/rupiah';
import { useShowcaseTheme } from '../../appearance';
import { balance, transactions } from '../../fixtures';
import '../../diagnostics.css';

const metrics = [
  ['production-amount', 'Nominal 3.2'],
  ['simulation-amount', 'Nominal simulasi'],
  ['glass-regular', 'Kaca regular'],
  ['glass-prominent', 'Kaca prominen'],
  ['glass-solid', 'Kontrol solid'],
] as const;

export default function Diagnostics() {
  const { scheme, select } = useShowcaseTheme();
  const [blur, setBlur] = useState(true);
  const [selected, setSelected] = useState('Dompet');
  const [period, setPeriod] = useState('Minggu');
  const [state, setState] = useState('');
  const [values, setValues] = useState<string[][]>([]);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const measure = () => {
      const results = metrics.flatMap(([id, label]) => {
        const element = root.current?.querySelector('[data-probe="' + id + '"]');
        if (!element) return [];
        const css = getComputedStyle(element);
        return [[label, css.fontFamily, css.fontSize, css.fontWeight, css.backdropFilter]];
      });
      setValues(results);
    };
    const media = matchMedia('(prefers-reduced-transparency: reduce)');
    const frame = requestAnimationFrame(measure);
    media.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
    };
  }, [blur, scheme]);

  return (
    <div className="diagnostics" ref={root}>
      <div className="diag-safe diag-safe-top">Batas simulasi · atas 44</div>
      <main className="diag-scroll" aria-label="Konten diagnostik">
        <header className="diag-header">
          <Link href="/">‹ Showcase</Link>
          <div role="group" aria-label="Tema diagnostik" className="diag-options">
            <button type="button" aria-pressed={scheme === 'light'} onClick={() => select('light')}>
              Terang
            </button>
            <button type="button" aria-pressed={scheme === 'dark'} onClick={() => select('dark')}>
              Gelap
            </button>
          </div>
        </header>
        <h1>Diagnostik visual</h1>
        <p className="diag-muted">Komponen produksi dan simulasi iOS pada layar yang sama.</p>

        <section aria-labelledby="diag-comparison">
          <h2 id="diag-comparison">Tipografi dan kontrol</h2>
          <div className="diag-pair">
            <div className="diag-card">
              <h3>Produksi 3.2</h3>
              <span className="diag-current-amount" data-probe="production-amount">
                {rp(balance)}
              </span>
              <ProductionButton label="Tinjau" onPress={() => setState('Tinjau produksi')} />
            </div>
            <div className="diag-card diag-summary">
              <h3>Simulasi web</h3>
              <span className="diag-proposed-amount" data-probe="simulation-amount">
                {rp(balance)}
              </span>
              <div role="group" aria-label="Interval simulasi" className="diag-segments">
                {['Hari', 'Minggu'].map((item) => (
                  <button
                    type="button"
                    key={item}
                    aria-pressed={period === item}
                    onClick={() => setPeriod(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="diag-lab">
          <div className="diag-lab-title">
            <h2 id="diag-lab">Uji kaca saat digulir</h2>
            <button type="button" aria-pressed={blur} onClick={() => setBlur(!blur)}>
              Blur {blur ? 'aktif' : 'mati'}
            </button>
          </div>
          <p className="diag-muted">Gulir panel. Bilah tetap di tempat, motif lewat di bawahnya.</p>
          <div className="diag-scene" data-blur={blur}>
            <div className="diag-feed" tabIndex={0} aria-label="Motif kontras yang bisa digulir">
              {[
                'Gaji masuk',
                'Kopi sore',
                'Belanja pasar',
                'Tagihan rumah',
                'Transfer tabungan',
              ].map((item, i) => (
                <div className="diag-tile" key={item}>
                  <b>{item}</b>
                  <span>{rp(125000 * (i + 1))}</span>
                </div>
              ))}
            </div>
            <div className="diag-float">
              <div
                className="diag-regular"
                data-probe="glass-regular"
                aria-label="Simulasi dock regular"
              >
                {(['Dompet', 'Tren'] as const).map((item) => (
                  <button
                    type="button"
                    key={item}
                    aria-pressed={selected === item}
                    onClick={() => setSelected(item)}
                  >
                    <HomeIcon
                      name={item === 'Dompet' ? 'wallet' : 'insight'}
                      color={colors.text}
                      size={18}
                    />
                    {item}
                  </button>
                ))}
              </div>
              <button
                type="button"
                data-probe="glass-prominent"
                className="diag-prominent"
                onClick={() => setState('Tambah simulasi')}
                aria-label="Tambah simulasi"
              >
                +
              </button>
              <span data-probe="glass-solid" className="diag-solid">
                Solid
              </span>
            </div>
          </div>
        </section>

        <section aria-labelledby="diag-css">
          <h2 id="diag-css">CSS terhitung</h2>
          <dl className="diag-metrics">
            {values.map(([label, font, size, weight, filter]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {font} · {size}/{weight}
                  <code>backdrop-filter: {filter}</code>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="diag-list">
          <h2 id="diag-list">Baris dan pilihan</h2>
          <div className="diag-pair">
            <div className="diag-card">
              <h3>HomeRow produksi</h3>
              <HomeRow
                icon="cup"
                title="Kopi susu"
                value={rp(-28000)}
                onPress={() => setState('Kopi susu · produksi')}
              />
            </div>
            <div className="diag-card">
              <h3>Grup inset · simulasi web</h3>
              <div className="diag-group">
                {transactions.slice(0, 2).map((item) => (
                  <button
                    type="button"
                    key={item.name}
                    onClick={() => setState(item.name + ' · simulasi')}
                  >
                    <HomeIcon name={item.icon} color={colors.link} size={16} />
                    <span>
                      {item.name}
                      <b>{rp(-item.amount)}</b>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p role="status">{state}</p>
        </section>

        <section>
          <h2>Khusus iOS</h2>
          <p>
            NativeTabs, kontrol SwiftUI, detent sheet, dan Liquid Glass sistem perlu build iOS serta
            uji perangkat. Di sini dock, kaca, dan grup memakai HTML/CSS dengan Inter lokal.
          </p>
        </section>
      </main>
      <div className="diag-safe diag-safe-bottom">Batas simulasi · bawah 34</div>
    </div>
  );
}
