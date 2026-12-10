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

// Nominal bahasa Indonesia memakai koma desimal hanya sebelum satuan pengali.
export function parseInformalRupiah(token: string): number | null {
  const match = /^(?:Rp\s*)?(0|[1-9]\d*)(?:,(\d{1,6}))?\s*(rb|ribu|k|jt|juta)$/iu.exec(
    token.trim(),
  );
  if (!match) {
    const plain = parseRupiah(token);
    return plain && plain > 0 ? plain : null;
  }
  const [, whole, fraction = '', unit] = match;
  const multiplier = /^(?:jt|juta)$/i.test(unit) ? 1_000_000n : 1_000n;
  const divisor = 10n ** BigInt(fraction.length);
  const scaled = BigInt(whole + fraction) * multiplier;
  if (scaled % divisor !== 0n) return null;
  const amount = Number(scaled / divisor);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}
