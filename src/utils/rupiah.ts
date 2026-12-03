const integer = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

export function formatRupiah(value: number): string {
  if (!Number.isSafeInteger(value)) throw new RangeError('Nominal di luar jangkauan.');
  return (value < 0 ? '−Rp' : 'Rp') + integer.format(Math.abs(value));
}

// Besaran positif atau nol. Jenis transaksi menyimpan arah arus uang.
export function parseRupiah(input: string): number | null {
  const digits = input.trim().replace(/^Rp\s*/i, '');
  if (!/^(?:0|[1-9]\d*|[1-9]\d{0,2}(?:\.\d{3})+)$/.test(digits)) return null;
  const value = Number(digits.replaceAll('.', ''));
  return Number.isSafeInteger(value) ? value : null;
}
