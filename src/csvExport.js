/**
 * CSV row-building logic extracted from exportCSV in index.html.
 */

export const CSV_HEADERS = [
  'ID Faktur',
  'Waktu',
  'Pelanggan',
  'Mesin',
  'Produk',
  'Nama File',
  'Ukuran',
  'Luas (m2)',
  'Qty',
  'Subtotal',
];

export const buildCSVRows = (orders, getProductById, getMachineById) => {
  const rows = [];
  orders.forEach((o) => {
    o.items.forEach((it) => {
      const prod = getProductById(it.productId);
      const machine = getMachineById(prod?.machineId);
      rows.push([
        o.orderId,
        new Date(o.timestamp).toLocaleString('id-ID'),
        o.customer,
        machine?.name || '-',
        prod?.name || '-',
        it.fileName || '-',
        `${it.length}x${it.width}`,
        ((it.length * it.width * it.quantity) / 10000).toFixed(2),
        it.quantity,
        it.price * it.quantity,
      ]);
    });
  });
  return rows;
};
