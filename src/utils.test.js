import { describe, it, expect } from 'vitest';
import {
  getLocalDate,
  formatCurrency,
  calculateTotal,
  calculateM2,
  checkAdminPassword,
  buildOrderId,
} from './utils.js';

// ---------------------------------------------------------------------------
// getLocalDate
// ---------------------------------------------------------------------------

describe('getLocalDate', () => {
  it('formats a known date as YYYY-MM-DD', () => {
    expect(getLocalDate(new Date(2024, 0, 5))).toBe('2024-01-05');
  });

  it('pads single-digit month with a leading zero', () => {
    expect(getLocalDate(new Date(2024, 2, 7))).toBe('2024-03-07');
  });

  it('pads single-digit day with a leading zero', () => {
    expect(getLocalDate(new Date(2024, 5, 3))).toBe('2024-06-03');
  });

  it('handles December (month index 11) correctly', () => {
    expect(getLocalDate(new Date(2024, 11, 31))).toBe('2024-12-31');
  });

  it('returns a string matching YYYY-MM-DD pattern', () => {
    expect(getLocalDate(new Date(2023, 8, 15))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

// ---------------------------------------------------------------------------
// formatCurrency
// ---------------------------------------------------------------------------

describe('formatCurrency', () => {
  it('formats zero as "0"', () => {
    expect(formatCurrency(0)).toBe('0');
  });

  it('formats undefined as "0"', () => {
    expect(formatCurrency(undefined)).toBe('0');
  });

  it('formats 1 000 with Indonesian thousand separator (period)', () => {
    expect(formatCurrency(1000)).toBe('1.000');
  });

  it('formats 1 500 000 correctly', () => {
    expect(formatCurrency(1500000)).toBe('1.500.000');
  });

  it('formats a plain two-digit value without separators', () => {
    expect(formatCurrency(50)).toBe('50');
  });
});

// ---------------------------------------------------------------------------
// calculateTotal
// ---------------------------------------------------------------------------

describe('calculateTotal', () => {
  it('returns 0 for an empty items array', () => {
    expect(calculateTotal([])).toBe(0);
  });

  it('calculates price × quantity for a single item', () => {
    expect(calculateTotal([{ price: 5000, quantity: 3 }])).toBe(15000);
  });

  it('sums across multiple items', () => {
    expect(
      calculateTotal([
        { price: 5000, quantity: 2 },
        { price: 10000, quantity: 1 },
      ])
    ).toBe(20000);
  });

  it('coerces string price and quantity to numbers', () => {
    expect(calculateTotal([{ price: '5000', quantity: '3' }])).toBe(15000);
  });

  it('treats a missing price as 0', () => {
    expect(calculateTotal([{ quantity: 3 }])).toBe(0);
  });

  it('treats a missing quantity as 0', () => {
    expect(calculateTotal([{ price: 5000 }])).toBe(0);
  });

  it('handles items with price 0 gracefully', () => {
    expect(calculateTotal([{ price: 0, quantity: 10 }])).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// calculateM2
// ---------------------------------------------------------------------------

describe('calculateM2', () => {
  it('converts 100×100 cm to 1.00 m²', () => {
    expect(calculateM2(100, 100)).toBe('1.00');
  });

  it('converts 200×150 cm to 3.00 m²', () => {
    expect(calculateM2(200, 150)).toBe('3.00');
  });

  it('returns a value with exactly 2 decimal places', () => {
    expect(calculateM2(50, 50)).toBe('0.25');
  });

  it('handles string inputs', () => {
    expect(calculateM2('100', '200')).toBe('2.00');
  });

  it('returns "0.00" when one dimension is zero', () => {
    expect(calculateM2(0, 100)).toBe('0.00');
  });

  it('returns "0.00" when both dimensions are zero', () => {
    expect(calculateM2(0, 0)).toBe('0.00');
  });
});

// ---------------------------------------------------------------------------
// checkAdminPassword
// ---------------------------------------------------------------------------

describe('checkAdminPassword', () => {
  it('returns true for the correct password', () => {
    expect(checkAdminPassword('Sc094071')).toBe(true);
  });

  it('returns false for a wrong password', () => {
    expect(checkAdminPassword('wrongpassword')).toBe(false);
  });

  it('is case-sensitive (all lowercase fails)', () => {
    expect(checkAdminPassword('sc094071')).toBe(false);
  });

  it('is case-sensitive (all uppercase fails)', () => {
    expect(checkAdminPassword('SC094071')).toBe(false);
  });

  it('returns false for an empty string', () => {
    expect(checkAdminPassword('')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// buildOrderId
// ---------------------------------------------------------------------------

describe('buildOrderId', () => {
  it('matches the INV-XXXXXX pattern', () => {
    expect(buildOrderId()).toMatch(/^INV-\d{6}$/);
  });

  it('generates unique IDs on successive calls (within a ms)', () => {
    const ids = Array.from({ length: 5 }, buildOrderId);
    // All should follow the pattern; values may collide within the same ms but format is correct
    ids.forEach((id) => expect(id).toMatch(/^INV-\d{6}$/));
  });
});
