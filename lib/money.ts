export function formatUgx(amount: number): string {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError("Invalid UGX amount");
  }
  return new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 }).format(amount);
}

export function formatUgxPrice(amount: number): string {
  return `UGX ${formatUgx(amount)}`;
}

export function parsePositiveUgx(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value <= 0) return null;
  return value;
}
