
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  RefreshCw,
  X,
} from 'lucide-react';

import {
  getProducts,
  getProductCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/productService';

import { formatCurrency } from '../../utils/formatCurrency';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const emptyForm = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  description: '',
};

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) return response.data.products;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getPagination = (response, itemCount, currentPage) => {
  const source = response?.pagination || response?.data?.pagination || response || {};
  const total = Number(source.total ?? source.totalProducts ?? itemCount);
  const limit = Number(source.limit ?? 10);
  const totalPages = Number(
    source.totalPages ?? Math.max(1, Math.ceil(total / limit))
  );

  return {
    total,
    totalPages: Math.max(1, totalPages),
    page: Number(source.page ?? currentPage),
  };
};

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    page: 1,
  });

  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const requestSequence = useRef(0);

  const fetchProducts = useCallback(
    () =>
      getProducts({
        search,
        category,
        page,
        limit: 10,
      }),
    [search, category, page]
  );

  useEffect(() => {
    const requestId = ++requestSequence.current;

    fetchProducts()
      .then((response) => {
        if (requestId !== requestSequence.current) return;

        const list = getList(response);
        setProducts(list);
        setPagination(getPagination(response, list.length, page));
      })
      .catch((err) => {
        if (requestId !== requestSequence.current) return;

        setError(err.message || 'Unable to load products.');
        setProducts([]);
      })
      .finally(() => {
        if (requestId === requestSequence.current) setLoading(false);
      });

    return () => {
      requestSequence.current += 1;
    };
  }, [fetchProducts, page, refreshKey]);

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
      const nextSearch = String(event.detail ?? '').trim();
      setLoading(true);
      setError('');
      setSearchParams((currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        if (nextSearch) {
          nextParams.set('search', nextSearch);
        } else {
          nextParams.delete('search');
        }
        return nextParams;
      }, { replace: true });
      setCategory('');
      setPage(1);
    };

    window.addEventListener('stocksquare:product-search', handleNavbarSearch);
    return () =>
      window.removeEventListener('stocksquare:product-search', handleNavbarSearch);
  }, [setSearchParams]);

  const refreshProducts = () => {
    setLoading(true);
    setError('');
    setRefreshKey((current) => current + 1);
  };

  const openCreateForm = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      description: product.description || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingProduct(null);
    setForm(emptyForm);
    setFormError('');
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const name = form.name.trim();
    const sku = form.sku.trim();
    const productCategory = form.category.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!name || !sku || !productCategory) {
      setFormError('Name, SKU and category are required.');
      return;
    }

    if (form.price === '' || !Number.isFinite(price) || price < 0) {
      setFormError('Enter a valid non-negative price.');
      return;
    }

    if (
      form.stock === '' ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setFormError('Stock must be a non-negative whole number.');
      return;
    }

    const payload = {
      name,
      sku,
      category: productCategory,
      price,
      stock,
      description: form.description.trim(),
    };

    setSaving(true);

    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, payload);
      } else {
        await createProduct(payload);
      }

      closeForm();
      setLoading(true);
      setError('');
      setRefreshKey((current) => current + 1);
    } catch (err) {
      setFormError(err.message || 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;

    setDeleting(true);

    try {
      await deleteProduct(deleteTarget._id);
      setDeleteTarget(null);

      if (products.length === 1 && page > 1) {
        setLoading(true);
        setError('');
        setPage((current) => current - 1);
      } else {
        setLoading(true);
        setError('');
        setRefreshKey((current) => current + 1);
      }
    } catch (err) {
      setError(err.message || 'Unable to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSearchChange = (value) => {
    const nextSearch = value.trim();
    if (nextSearch !== search || page !== 1) {
      setLoading(true);
      setError('');
      setPage(1);
    }

    const nextParams = new URLSearchParams(searchParams);

    if (nextSearch) {
      nextParams.set('search', nextSearch);
    } else {
      nextParams.delete('search');
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handlePageChange = (nextPage) => {
    if (nextPage !== page) {
      setLoading(true);
      setError('');
      setPage(nextPage);
    }
  };

  const columns = [
    {
      key: 'product',
      label: 'Product',
      render: (row) => (
        <div className="flex min-w-[180px] items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#365563] text-[#00DF72]">
            <Package size={19} />
          </div>
          <div>
            <p className="font-semibold text-white">{row.name}</p>
            <p className="mt-1 text-xs text-[#82949A]">{row.sku}</p>
          </div>
        </div>
      ),
    },
    { key: 'category', label: 'Category' },
    {
      key: 'price',
      label: 'Price',
      render: (row) => (
        <span className="font-semibold text-white">
          {formatCurrency(row.price)}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (row) => (
        <span
          className={`font-semibold ${
            Number(row.stock) <= 5 ? 'text-amber-400' : 'text-[#00DF72]'
          }`}
        >
          {row.stock}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEditForm(row)}
            aria-label={`Edit ${row.name}`}
            className="rounded-lg border border-[#365563] p-2 text-[#AAB8BC] transition hover:border-[#00DF72] hover:text-[#00DF72]"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            aria-label={`Delete ${row.name}`}
            className="rounded-lg border border-[#365563] p-2 text-[#AAB8BC] transition hover:border-red-400 hover:text-red-400"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Inventory"
        title="Product Management"
        description="Manage your store products, pricing and available stock."
        action={
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00DF72] px-4 py-3 text-sm font-bold text-[#111E22] transition hover:bg-[#00c965]"
          >
            <Plus size={18} />
            Add Product
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5">
          <p className="text-sm text-[#AAB8BC]">Products on this page</p>
          <p className="mt-2 text-3xl font-bold text-white">{products.length}</p>
        </div>
        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5">
          <p className="text-sm text-[#AAB8BC]">Total matching products</p>
          <p className="mt-2 text-3xl font-bold text-white">{pagination.total}</p>
        </div>
        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5">
          <p className="text-sm text-[#AAB8BC]">Low-stock products on page</p>
          <p className="mt-2 text-3xl font-bold text-amber-400">
            {products.filter((product) => Number(product.stock) <= 5).length}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#365563] bg-[#233A44] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="flex-1">
            <SearchBar
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by product name or SKU..."
            />
          </div>

          <select
            value={category}
            onChange={(event) => {
              const nextCategory = event.target.value;
              if (nextCategory !== category || page !== 1) {
                setLoading(true);
                setError('');
              }
              setCategory(nextCategory);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-[#365563] bg-[#17262E] px-4 text-sm text-white outline-none focus:border-[#00DF72] lg:w-56"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option value={item} key={item}>
                {item}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={refreshProducts}
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#365563] px-4 text-sm font-semibold text-[#AAB8BC] hover:bg-[#365563] hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
        {categoryError && (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {categoryError}
          </p>
        )}
      </section>

      {error && <ErrorMessage message={error} onRetry={refreshProducts} />}

      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Try changing your search or category filter, or add a new product."
          action={
            <button
              type="button"
              onClick={openCreateForm}
              className="rounded-xl bg-[#00DF72] px-4 py-2.5 text-sm font-bold text-[#111E22]"
            >
              Add your first product
            </button>
          }
        />
      ) : (
        <>
          <DataTable columns={columns} data={products} />

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
            className="my-auto w-full max-w-2xl rounded-2xl border border-[#365563] bg-[#233A44] p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 id="product-form-title" className="text-xl font-bold text-white">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <p className="mt-1 text-sm text-[#AAB8BC]">
                  Enter the product details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close product form"
                className="rounded-lg p-2 text-[#AAB8BC] hover:bg-[#365563] hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { name: 'name', label: 'Product Name', placeholder: 'Enter product name' },
                  { name: 'sku', label: 'SKU', placeholder: 'e.g. SKU-1001' },
                  { name: 'category', label: 'Category', placeholder: 'e.g. Clothing' },
                  { name: 'price', label: 'Price (₹)', placeholder: '0.00', type: 'number' },
                  { name: 'stock', label: 'Stock Quantity', placeholder: '0', type: 'number' },
                ].map((field) => (
                  <div key={field.name}>
                    <label
                      htmlFor={`product-${field.name}`}
                      className="mb-2 block text-sm font-medium text-[#AAB8BC]"
                    >
                      {field.label}
                    </label>
                    <input
                      id={`product-${field.name}`}
                      name={field.name}
                      type={field.type || 'text'}
                      value={form[field.name]}
                      onChange={handleFormChange}
                      placeholder={field.placeholder}
                      min={field.type === 'number' ? '0' : undefined}
                      step={field.name === 'price' ? '0.01' : field.name === 'stock' ? '1' : undefined}
                      required
                      className="h-11 w-full rounded-xl border border-[#365563] bg-[#17262E] px-3 text-sm text-white outline-none placeholder:text-[#82949A] focus:border-[#00DF72]"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="product-description"
                  className="mb-2 block text-sm font-medium text-[#AAB8BC]"
                >
                  Description
                </label>
                <textarea
                  id="product-description"
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Optional product description"
                  className="w-full resize-y rounded-xl border border-[#365563] bg-[#17262E] px-3 py-3 text-sm text-white outline-none placeholder:text-[#82949A] focus:border-[#00DF72]"
                />
              </div>

              {formError && (
                <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                  {formError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#365563] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-[#365563] px-5 py-2.5 text-sm font-semibold text-[#AAB8BC] hover:bg-[#365563]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#00DF72] px-5 py-2.5 text-sm font-bold text-[#111E22] hover:bg-[#00c965] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name || ''}"? This action cannot be undone.`}
        confirmText="Delete Product"
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}

export default Products;
