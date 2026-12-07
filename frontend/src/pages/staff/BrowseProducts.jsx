import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  getProductCategories,
  getProducts,
} from '../../services/productService';

const currency = (value = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) return response.data.products;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getPagination = (response, productCount, page, limit) => {
  const source = response?.pagination || response?.data?.pagination || response;

  const total = Number(
    source?.total ?? source?.totalProducts ?? productCount
  );

  const totalPages = Number(
    source?.totalPages ?? Math.max(1, Math.ceil(total / limit))
  );

  return {
    total,
    totalPages: Math.max(1, totalPages),
    page: Number(source?.page || page),
  };
};

export default function BrowseProducts() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get('page')) || 1)
  );

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    page: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const limit = 9;

  const requestSequence = useRef(0);

  const loadProducts = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setLoading(true);
    setError('');

    try {
      const response = await getProducts({
        page,
        limit,
        search: search.trim(),
        category,
      });

      if (requestId !== requestSequence.current) return;

      const list = getList(response);

      setProducts(list);
      setPagination(getPagination(response, list.length, page, limit));
    } catch (err) {
      if (requestId !== requestSequence.current) return;

      setProducts([]);
      setError(err?.message || 'Products load nahi ho paye.');
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 300);

    return () => {
      clearTimeout(timer);
      requestSequence.current += 1;
    };
  }, [loadProducts]);

  useEffect(() => {
    let active = true;

    getProductCategories()
      .then((response) => {
        if (!active) return;
        if (!Array.isArray(response?.categories)) {
          setCategoryError('Unable to load product categories.');
          return;
        }
        setCategories(response.categories);
      })
      .catch((err) => {
        if (active) {
          setCategoryError(err.message || 'Unable to load product categories.');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleNavbarSearch = (event) => {
      setSearch(String(event.detail ?? '').trim());
      setCategory('');
      setPage(1);
    };

    window.addEventListener('stocksquare:product-search', handleNavbarSearch);
    return () =>
      window.removeEventListener('stocksquare:product-search', handleNavbarSearch);
  }, []);

  useEffect(() => {
    const params = {};

    if (search.trim()) params.search = search.trim();
    if (category) params.category = category;
    if (page > 1) params.page = String(page);

    setSearchParams(params, { replace: true });
  }, [search, category, page, setSearchParams]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategory = (value) => {
    setCategory(value);
    setPage(1);
  };

  return (
    <div className="space-y-7">
      <section>
        <p className="mb-2 text-sm font-medium text-[#00DF72]">
          INVENTORY CATALOG
        </p>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Browse Products
        </h1>
        <p className="mt-2 text-sm text-[#AAB8BC]">
          Search products, explore categories and check available stock.
        </p>
      </section>

      <section className="rounded-xl border border-[#365563] bg-[#233A44] p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_240px_auto]">
          <div>
            <label
              htmlFor="product-search"
              className="mb-2 block text-xs font-medium text-[#AAB8BC]"
            >
              Search products
            </label>
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search by product name or SKU..."
              className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-4 py-3 text-sm text-white outline-none placeholder:text-[#82949A] focus:border-[#00DF72]"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="mb-2 block text-xs font-medium text-[#AAB8BC]"
            >
              Filter by category
            </label>
            <select
              id="product-category"
              value={category}
              onChange={(event) => handleCategory(event.target.value)}
              className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-4 py-3 text-sm text-white outline-none focus:border-[#00DF72]"
            >
              <option value="">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('');
                setPage(1);
              }}
              className="w-full rounded-lg border border-[#365563] px-4 py-3 text-sm font-medium text-[#E8EFF0] transition hover:border-[#00DF72] hover:text-[#00DF72] md:w-auto"
            >
              Reset Filters
            </button>
          </div>
        </div>
        {categoryError && (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {categoryError}
          </p>
        )}
      </section>

      <section className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-white">Product Catalog</h2>
          <p className="mt-1 text-sm text-[#AAB8BC]">
            {loading ? 'Loading products...' : `${pagination.total} products found`}
          </p>
        </div>

        <p className="text-xs text-[#82949A]">
          Page {pagination.page} of {pagination.totalPages}
        </p>
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
          <button
            type="button"
            onClick={loadProducts}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#365563] bg-[#233A44] p-12 text-center text-sm text-[#AAB8BC]">
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-[#365563] bg-[#233A44] p-12 text-center">
          <p className="text-lg font-semibold text-white">
            No products found
          </p>
          <p className="mt-2 text-sm text-[#AAB8BC]">
            Try another search term or change the category filter.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const stock = Number(product.stock) || 0;
            const isOutOfStock = stock <= 0;
            const isLowStock = stock > 0 && stock <= 5;

            return (
              <article
                key={product._id}
                className="flex flex-col rounded-xl border border-[#365563] bg-[#233A44] p-5 transition hover:border-[#00DF72]/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-md bg-[#17262E] px-3 py-1 text-xs text-[#AAB8BC]">
                    {product.category || 'Uncategorized'}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      isOutOfStock
                        ? 'bg-red-500/10 text-red-300'
                        : isLowStock
                          ? 'bg-amber-500/10 text-amber-300'
                          : 'bg-[#00DF72]/10 text-[#00DF72]'
                    }`}
                  >
                    {isOutOfStock
                      ? 'Out of stock'
                      : isLowStock
                        ? 'Low stock'
                        : 'In stock'}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-white">
                  {product.name}
                </h3>

                <p className="mt-1 text-xs text-[#82949A]">
                  SKU: {product.sku || '—'}
                </p>

                {product.description && (
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#AAB8BC]">
                    {product.description}
                  </p>
                )}

                <div className="mt-auto flex items-end justify-between border-t border-[#365563] pt-5">
                  <div>
                    <p className="text-xs text-[#82949A]">Selling Price</p>
                    <p className="mt-1 text-xl font-bold text-white">
                      {currency(product.price)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#82949A]">Available Qty</p>
                    <p className="mt-1 text-lg font-semibold text-[#00DF72]">
                      {stock}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => {
                    window.location.href = `/staff/create-order?product=${product._id}`;
                  }}
                  className="mt-5 w-full rounded-lg bg-[#00DF72] px-4 py-3 text-sm font-semibold text-[#111E22] transition hover:bg-[#00c965] disabled:cursor-not-allowed disabled:bg-[#52666d] disabled:text-[#AAB8BC]"
                >
                  {isOutOfStock ? 'Currently Unavailable' : 'Create Order'}
                </button>
              </article>
            );
          })}
        </section>
      )}

      {!loading && pagination.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded-lg border border-[#365563] px-4 py-2 text-sm text-white transition hover:border-[#00DF72] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          {Array.from(
            { length: pagination.totalPages },
            (_, index) => index + 1
          )
            .filter(
              (number) =>
                number === 1 ||
                number === pagination.totalPages ||
                Math.abs(number - page) <= 1
            )
            .map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPage(number)}
                className={`h-10 min-w-10 rounded-lg px-3 text-sm font-medium ${
                  page === number
                    ? 'bg-[#00DF72] text-[#111E22]'
                    : 'border border-[#365563] text-white hover:border-[#00DF72]'
                }`}
              >
                {number}
              </button>
            ))}

          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() =>
              setPage((current) =>
                Math.min(pagination.totalPages, current + 1)
              )
            }
            className="rounded-lg border border-[#365563] px-4 py-2 text-sm text-white transition hover:border-[#00DF72] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}