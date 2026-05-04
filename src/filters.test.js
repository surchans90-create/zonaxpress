import { describe, it, expect } from 'vitest';
import { filterOrdersByDateRange, filterSalesOrders } from './filters.js';

const makeOrder = (overrides = {}) => ({
  id: 'default-id',
  orderId: 'INV-000',
  customer: 'Default Customer',
  timestamp: '2024-06-15T10:30:00Z',
  items: [],
  status: 'pending',
  ...overrides,
});

// ---------------------------------------------------------------------------
// filterOrdersByDateRange
// ---------------------------------------------------------------------------

describe('filterOrdersByDateRange', () => {
  const orders = [
    makeOrder({ orderId: 'INV-001', timestamp: '2024-06-01T09:00:00Z' }),
    makeOrder({ orderId: 'INV-002', timestamp: '2024-06-15T10:30:00Z' }),
    makeOrder({ orderId: 'INV-003', timestamp: '2024-06-30T23:59:59Z' }),
    makeOrder({ orderId: 'INV-004', timestamp: '2024-07-01T00:00:00Z' }),
  ];

  it('includes all orders within the date range', () => {
    const result = filterOrdersByDateRange(orders, {
      start: '2024-06-01',
      end: '2024-06-30',
    });
    expect(result.map((o) => o.orderId)).toEqual([
      'INV-001',
      'INV-002',
      'INV-003',
    ]);
  });

  it('is inclusive on the start boundary', () => {
    const result = filterOrdersByDateRange(orders, {
      start: '2024-06-01',
      end: '2024-06-01',
    });
    expect(result.map((o) => o.orderId)).toEqual(['INV-001']);
  });

  it('is inclusive on the end boundary', () => {
    const result = filterOrdersByDateRange(orders, {
      start: '2024-06-30',
      end: '2024-06-30',
    });
    expect(result.map((o) => o.orderId)).toEqual(['INV-003']);
  });

  it('excludes orders outside the range', () => {
    const result = filterOrdersByDateRange(orders, {
      start: '2024-07-01',
      end: '2024-07-31',
    });
    expect(result.map((o) => o.orderId)).toEqual(['INV-004']);
  });

  it('returns an empty array when no orders match', () => {
    const result = filterOrdersByDateRange(orders, {
      start: '2025-01-01',
      end: '2025-01-31',
    });
    expect(result).toHaveLength(0);
  });

  it('returns all orders when the range covers all timestamps', () => {
    const result = filterOrdersByDateRange(orders, {
      start: '2000-01-01',
      end: '2099-12-31',
    });
    expect(result).toHaveLength(orders.length);
  });

  it('handles an inverted range (start > end) by returning nothing', () => {
    const result = filterOrdersByDateRange(orders, {
      start: '2024-06-30',
      end: '2024-06-01',
    });
    expect(result).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// filterSalesOrders
// ---------------------------------------------------------------------------

describe('filterSalesOrders', () => {
  const today = '2024-06-15';

  const orders = [
    makeOrder({
      orderId: 'INV-100',
      customer: 'Alice',
      timestamp: '2024-06-15T08:00:00Z',
    }),
    makeOrder({
      orderId: 'INV-101',
      customer: 'Bob',
      timestamp: '2024-06-15T09:00:00Z',
    }),
    makeOrder({
      orderId: 'INV-099',
      customer: 'Alice',
      timestamp: '2024-06-14T09:00:00Z', // yesterday
    }),
  ];

  it("returns only today's orders when search term is empty", () => {
    const result = filterSalesOrders(orders, today, '');
    expect(result.map((o) => o.orderId)).toEqual(['INV-100', 'INV-101']);
  });

  it('excludes orders from other dates', () => {
    const result = filterSalesOrders(orders, today, '');
    expect(result.every((o) => o.timestamp.startsWith('2024-06-15'))).toBe(
      true
    );
  });

  it('filters by exact customer name (case-insensitive)', () => {
    const result = filterSalesOrders(orders, today, 'alice');
    expect(result.map((o) => o.orderId)).toEqual(['INV-100']);
  });

  it('filters by partial customer name', () => {
    const result = filterSalesOrders(orders, today, 'bo');
    expect(result.map((o) => o.orderId)).toEqual(['INV-101']);
  });

  it('filters by order ID', () => {
    const result = filterSalesOrders(orders, today, 'INV-101');
    expect(result.map((o) => o.orderId)).toEqual(['INV-101']);
  });

  it('is case-insensitive for order ID search', () => {
    const result = filterSalesOrders(orders, today, 'inv-101');
    expect(result.map((o) => o.orderId)).toEqual(['INV-101']);
  });

  it("returns empty array when search term matches no today's orders", () => {
    const result = filterSalesOrders(orders, today, 'ZZZ-NOBODY');
    expect(result).toHaveLength(0);
  });

  it('returns empty array when there are no orders at all', () => {
    const result = filterSalesOrders([], today, '');
    expect(result).toHaveLength(0);
  });
});
