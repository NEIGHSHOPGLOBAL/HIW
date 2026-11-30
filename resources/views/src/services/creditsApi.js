/**
 * Credits API client — balance, ledger, packages, mock checkout (user.md §6-9).
 */

import userApi from './authApi';

export async function fetchBalance() {
  const res = await userApi.get('/credits/balance');
  return res.data.data.balance;
}

export async function fetchTransactions() {
  const res = await userApi.get('/credits/transactions');
  return res.data.data;
}

export async function fetchPackages() {
  const res = await userApi.get('/credits/packages');
  return res.data.data;
}

export async function startCheckout(packageId) {
  const res = await userApi.post('/credits/checkout', { packageId });
  return res.data.data;
}

export async function confirmCheckout(orderId, outcome) {
  const res = await userApi.post(`/credits/checkout/${orderId}/confirm`, { outcome });
  return res.data.data;
}

export async function fetchPayments() {
  const res = await userApi.get('/credits/payments');
  return res.data.data;
}

export default { fetchBalance, fetchTransactions, fetchPackages, startCheckout, confirmCheckout, fetchPayments };
