
import { apiRequest } from './api';

export const getProducts = ({
  search = '',
  category = '',
  page = 1,
  limit = 10,
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) params.set('search', search.trim());
  if (category) params.set('category', category);

  return apiRequest(`/products?${params.toString()}`);
};

export const getProductCategories = () =>
  apiRequest('/products/categories');

export const createProduct = (productData) =>
  apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify(productData),
  });

export const updateProduct = (productId, productData) =>
  apiRequest(`/products/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  });

export const deleteProduct = (productId) =>
  apiRequest(`/products/${productId}`, {
    method: 'DELETE',
  });
