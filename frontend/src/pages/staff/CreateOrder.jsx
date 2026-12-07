import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getProducts } from '../../services/productService';
import { createOrder } from '../../services/orderService';

const currency = (value = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const getProductsList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) return response.data.products;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

export default function CreateOrder() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([
    { productId: '', quantity: 1 },
  ]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setLoadingProducts(true);
      setError('');

      try {
        const response = await getProducts({
          page: 1,
          limit: 100,
        });

        if (!active) return;

        const list = getProductsList(response).filter(
          (product) => Number(product.stock) > 0
        );

        setProducts(list);

        const requestedProduct = searchParams.get('product');
        if (requestedProduct && list.some((p) => p._id === requestedProduct)) {
          setItems([{ productId: requestedProduct, quantity: 1 }]);
        }
      } catch (err) {
        if (active) {
          setError(err?.message || 'Products load nahi ho paye.');
        }
      } finally {
        if (active) setLoadingProducts(false);
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, [searchParams]);

  const selectedIds = items
    .map((item) => item.productId)
    .filter(Boolean);

  const selectedProducts = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        product: products.find((p) => p._id === item.productId),
      })),
    [items, products]
  );

  const totalAmount = selectedProducts.reduce((total, item) => {
    return total + (Number(item.product?.price) || 0) * item.quantity;
  }, 0);

  const updateItem = (index, field, value) => {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    setItems((current) => [
      ...current,
      { productId: '', quantity: 1 },
    ]);
  };

  const removeItem = (index) => {
    setItems((current) => current.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!items.length || items.some((item) => !item.productId)) {
      setError('Please select a product for every order row.');
      return;
    }

    if (new Set(selectedIds).size !== selectedIds.length) {
      setError('Same product ko multiple rows mein select mat karo.');
      return;
    }

    for (const item of selectedProducts) {
      const quantity = Number(item.quantity);
      const stock = Number(item.product?.stock || 0);

      if (!Number.isInteger(quantity) || quantity < 1) {
        setError('Quantity must be a positive whole number.');
        return;
      }

      if (quantity > stock) {
        setError(
          `${item.product?.name || 'Product'} ke liye sirf ${stock} units available hain.`
        );
        return;
      }
    }

    setSubmitting(true);

    try {
      await createOrder({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
        })),
      });

      setSuccess('Order successfully placed.');
      navigate('/staff/my-orders', {
        replace: true,
        state: { message: 'Your order was placed successfully.' },
      });
    } catch (err) {
      setError(err?.message || 'Order place nahi ho paya.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <section>
        <p className="mb-2 text-sm font-medium text-[#00DF72]">
          ORDER MANAGEMENT
        </p>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Create New Order
        </h1>
        <p className="mt-2 text-sm text-[#AAB8BC]">
          Select products and quantities to place a store order.
        </p>
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-[#00DF72]/30 bg-[#00DF72]/10 p-4 text-sm text-[#00DF72]">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="overflow-hidden rounded-xl border border-[#365563] bg-[#233A44]">
          <div className="flex flex-col justify-between gap-3 border-b border-[#365563] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-white">Order Items</h2>
              <p className="mt-1 text-sm text-[#AAB8BC]">
                Add one or more products to this order.
              </p>
            </div>

            <button
              type="button"
              onClick={addItem}
              disabled={loadingProducts || products.length === 0}
              className="rounded-lg border border-[#00DF72] px-4 py-2.5 text-sm font-semibold text-[#00DF72] hover:bg-[#00DF72]/10 disabled:opacity-40"
            >
              + Add Product
            </button>
          </div>

          {loadingProducts ? (
            <div className="p-8 text-center text-sm text-[#AAB8BC]">
              Loading available products...
            </div>
          ) : products.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#AAB8BC]">
              No products are currently in stock.
            </div>
          ) : (
            <div className="space-y-4 p-5">
              {items.map((item, index) => {
                const product = products.find(
                  (p) => p._id === item.productId
                );

                return (
                  <div
                    key={index}
                    className="grid gap-3 rounded-lg border border-[#365563] bg-[#1b3038] p-4 md:grid-cols-[1fr_130px_140px_auto] md:items-end"
                  >
                    <div>
                      <label
                        htmlFor={`product-${index}`}
                        className="mb-2 block text-xs font-medium text-[#AAB8BC]"
                      >
                        Product
                      </label>

                      <select
                        id={`product-${index}`}
                        value={item.productId}
                        onChange={(event) =>
                          updateItem(index, 'productId', event.target.value)
                        }
                        required
                        className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-3 py-3 text-sm text-white outline-none focus:border-[#00DF72]"
                      >
                        <option value="">Select product</option>
                        {products.map((p) => (
                          <option
                            key={p._id}
                            value={p._id}
                            disabled={
                              selectedIds.includes(p._id) &&
                              p._id !== item.productId
                            }
                          >
                            {p.name} — Stock: {p.stock}
                          </option>
                        ))}
                      </select>

                      {product && (
                        <p className="mt-2 text-xs text-[#82949A]">
                          {product.sku || 'No SKU'} · {currency(product.price)}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`quantity-${index}`}
                        className="mb-2 block text-xs font-medium text-[#AAB8BC]"
                      >
                        Quantity
                      </label>
                      <input
                        id={`quantity-${index}`}
                        type="number"
                        min="1"
                        max={product?.stock || 1}
                        value={item.quantity}
                        onChange={(event) =>
                          updateItem(
                            index,
                            'quantity',
                            event.target.value
                          )
                        }
                        required
                        className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-3 py-3 text-sm text-white outline-none focus:border-[#00DF72]"
                      />
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-medium text-[#AAB8BC]">
                        Subtotal
                      </p>
                      <p className="rounded-lg bg-[#17262E] px-3 py-3 text-sm font-semibold text-white">
                        {currency(
                          (Number(product?.price) || 0) *
                            (Number(item.quantity) || 0)
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={items.length === 1}
                      onClick={() => removeItem(index)}
                      className="rounded-lg border border-red-500/30 px-4 py-3 text-sm text-red-300 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#365563] bg-[#233A44] p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#AAB8BC]">Order Total</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {currency(totalAmount)}
              </p>
              <p className="mt-1 text-xs text-[#82949A]">
                {items.length} product line(s)
              </p>
            </div>

            <span className="text-3xl text-[#00DF72]">₹</span>
          </div>

          <div className="mt-5 flex flex-col-reverse gap-3 border-t border-[#365563] pt-5 sm:flex-row sm:justify-end">
            <Link
              to="/staff/products"
              className="rounded-lg border border-[#365563] px-5 py-3 text-center text-sm font-medium text-white hover:border-[#00DF72]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                submitting ||
                loadingProducts ||
                products.length === 0
              }
              className="rounded-lg bg-[#00DF72] px-6 py-3 text-sm font-semibold text-[#111E22] hover:bg-[#00c965] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}