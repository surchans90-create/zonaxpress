/**
 * Pure utility functions extracted from index.html.
 * index.html should import these instead of duplicating them inline.
 */

export const getLocalDate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatCurrency = (v) =>
  new Intl.NumberFormat('id-ID').format(v || 0);

export const calculateTotal = (items) =>
  items.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 0), 0);

export const calculateM2 = (l, w) =>
  ((Number(l) * Number(w)) / 10000).toFixed(2);

export const ADMIN_PASSWORD = 'Sc094071';

export const checkAdminPassword = (input) => input === ADMIN_PASSWORD;

export const buildOrderId = () => `INV-${Date.now().toString().slice(-6)}`;
