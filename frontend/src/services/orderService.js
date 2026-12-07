import { apiRequest } from './api';

export const createOrder = (data) =>
  apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify({
      items: (data.items || []).map((item) => ({
        product: item.productId || item.product,
        quantity: Number(item.quantity),
      })),
    }),
  });

export const getMyOrders = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(`/orders/my-orders${query ? `?${query}` : ''}`);
};

export const getAllOrders = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(`/orders${query ? `?${query}` : ''}`);
};