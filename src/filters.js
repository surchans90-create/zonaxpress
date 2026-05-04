/**
 * Pure order-filtering functions extracted from the useMemo hooks in App.
 */

export const filterOrdersByDateRange = (orders, dateRange) =>
  orders.filter((o) => {
    const orderDate = o.timestamp.split('T')[0];
    return orderDate >= dateRange.start && orderDate <= dateRange.end;
  });

export const filterSalesOrders = (orders, today, searchTerm) =>
  orders.filter((o) => {
    const orderDate = o.timestamp.split('T')[0];
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      o.customer.toLowerCase().includes(term) ||
      o.orderId.toLowerCase().includes(term);
    return orderDate === today && matchesSearch;
  });
