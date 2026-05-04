import { describe, it, expect } from 'vitest';
import { buildCSVRows, CSV_HEADERS } from './csvExport.js';

// ---------------------------------------------------------------------------
// Test fixtures
// ---------------------------------------------------------------------------

const products = [
  { id: 'p1', name: 'Banner', price: 5000, machineId: 'm1' },
  { id: 'p2', name: 'Sticker', price: 3000, machineId: 'm2' },
];

const machines = [
  { id: 'm1', name: 'Plotter' },
  { id: 'm2', name: 'UV Printer' },
];

const getProductById = (id) => products.find((p) => p.id === id);
const getMachineById = (id) => machines.find((m) => m.id === id);

const makeOrder = (overrides = {}) => ({
  id: 'ord1',
  orderId: 'INV-001',
  customer: 'Test Co',
  timestamp: '2024-06-15T10:00:00Z',
  items: [
    {
      productId: 'p1',
      fileName: 'banner.pdf',
      length: 200,
      width: 100,
      quantity: 2,
      price: 5000,
    },
  ],
  ...overrides,
});

// ---------------------------------------------------------------------------
// CSV_HEADERS
// ---------------------------------------------------------------------------

describe('CSV_HEADERS', () => {
  it('has exactly 10 columns', () => {
    expect(CSV_HEADERS).toHaveLength(10);
  });

  it('starts with ID Faktur', () => {
    expect(CSV_HEADERS[0]).toBe('ID Faktur');
  });

  it('ends with Subtotal', () => {
    expect(CSV_HEADERS[9]).toBe('Subtotal');
  });
});

// ---------------------------------------------------------------------------
// buildCSVRows — row count
// ---------------------------------------------------------------------------

describe('buildCSVRows — row count', () => {
  it('produces one row per item', () => {
    const rows = buildCSVRows([makeOrder()], getProductById, getMachineById);
    expect(rows).toHaveLength(1);
  });

  it('produces multiple rows when an order has multiple items', () => {
    const order = makeOrder({
      items: [
        { productId: 'p1', fileName: 'a.pdf', length: 100, width: 100, quantity: 1, price: 5000 },
        { productId: 'p2', fileName: 'b.pdf', length: 50, width: 50, quantity: 3, price: 3000 },
      ],
    });
    const rows = buildCSVRows([order], getProductById, getMachineById);
    expect(rows).toHaveLength(2);
  });

  it('returns an empty array for a list of orders with no items', () => {
    const rows = buildCSVRows([makeOrder({ items: [] })], getProductById, getMachineById);
    expect(rows).toHaveLength(0);
  });

  it('returns an empty array when given no orders', () => {
    const rows = buildCSVRows([], getProductById, getMachineById);
    expect(rows).toHaveLength(0);
  });

  it('accumulates rows across multiple orders', () => {
    const rows = buildCSVRows(
      [makeOrder({ orderId: 'INV-001' }), makeOrder({ orderId: 'INV-002' })],
      getProductById,
      getMachineById
    );
    expect(rows).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// buildCSVRows — column values
// ---------------------------------------------------------------------------

describe('buildCSVRows — column values', () => {
  const rows = buildCSVRows([makeOrder()], getProductById, getMachineById);
  const row = rows[0];

  it('column 0: order ID', () => {
    expect(row[0]).toBe('INV-001');
  });

  it('column 2: customer name', () => {
    expect(row[2]).toBe('Test Co');
  });

  it('column 3: resolved machine name', () => {
    expect(row[3]).toBe('Plotter');
  });

  it('column 4: resolved product name', () => {
    expect(row[4]).toBe('Banner');
  });

  it('column 5: file name', () => {
    expect(row[5]).toBe('banner.pdf');
  });

  it('column 6: dimensions as LxW string', () => {
    expect(row[6]).toBe('200x100');
  });

  it('column 7: area in m² — 200×100×2 / 10000 = 4.00', () => {
    expect(row[7]).toBe('4.00');
  });

  it('column 8: quantity', () => {
    expect(row[8]).toBe(2);
  });

  it('column 9: subtotal = price × quantity', () => {
    expect(row[9]).toBe(10000);
  });
});

// ---------------------------------------------------------------------------
// buildCSVRows — fallback / edge cases
// ---------------------------------------------------------------------------

describe('buildCSVRows — fallbacks', () => {
  it('uses "-" for machine name when product is not found', () => {
    const order = makeOrder({
      items: [{ productId: 'unknown', fileName: '', length: 10, width: 10, quantity: 1, price: 0 }],
    });
    const rows = buildCSVRows([order], getProductById, getMachineById);
    expect(rows[0][3]).toBe('-');
  });

  it('uses "-" for product name when product is not found', () => {
    const order = makeOrder({
      items: [{ productId: 'unknown', fileName: '', length: 10, width: 10, quantity: 1, price: 0 }],
    });
    const rows = buildCSVRows([order], getProductById, getMachineById);
    expect(rows[0][4]).toBe('-');
  });

  it('uses "-" for an empty fileName', () => {
    const order = makeOrder({
      items: [{ ...makeOrder().items[0], fileName: '' }],
    });
    const rows = buildCSVRows([order], getProductById, getMachineById);
    expect(rows[0][5]).toBe('-');
  });

  it('uses "-" for a missing fileName field', () => {
    const item = { productId: 'p1', length: 100, width: 100, quantity: 1, price: 5000 };
    const rows = buildCSVRows([makeOrder({ items: [item] })], getProductById, getMachineById);
    expect(rows[0][5]).toBe('-');
  });

  it('handles an item with zero price and quantity', () => {
    const item = { productId: 'p1', fileName: 'x.pdf', length: 0, width: 0, quantity: 0, price: 0 };
    const rows = buildCSVRows([makeOrder({ items: [item] })], getProductById, getMachineById);
    expect(rows[0][7]).toBe('0.00');
    expect(rows[0][9]).toBe(0);
  });
});
