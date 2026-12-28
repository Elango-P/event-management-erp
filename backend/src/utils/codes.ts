import crypto from 'crypto';

export function generateCode(prefix: string): string {
  const year = new Date().getFullYear().toString().slice(-2);
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${year}${rand}`;
}

export function toNumber(value: unknown): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseFloat(value) || 0;
  if (typeof value === 'object' && 'toNumber' in (value as Record<string, unknown>)) {
    return (value as { toNumber: () => number }).toNumber();
  }
  return Number(value) || 0;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
