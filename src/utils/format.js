const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** Formata um valor em dólares. Ex.: 1200 → "$1,200" */
export const formatMoney = (amount) => currencyFormatter.format(amount);
