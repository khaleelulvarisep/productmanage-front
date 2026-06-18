import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { getApiErrorMessage } from '../api/axios'
import DeleteModal from '../components/DeleteModal'
import ProductList from '../components/ProductList'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useAddToCart } from '../hooks/useAddToCart'
import { useDeleteProduct } from '../hooks/useDeleteProduct'
import { useProducts } from '../hooks/useProducts'

const CartIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 3h2l.4 2M7 13h10l3-8H6.4M7 13 5.4 5M7 13l-2 5h13M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
    />
  </svg>
)

const Products = () => {
  const { user, logout } = useAuth()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [productToDelete, setProductToDelete] = useState(null)
  const [addingProductId, setAddingProductId] = useState(null)
  const { data: products = [], isLoading, isError, error } = useProducts(search)
  const deleteProduct = useDeleteProduct()
  const addToCart = useAddToCart()

  const confirmDelete = async () => {
    if (!productToDelete) {
      return
    }

    try {
      await deleteProduct.mutateAsync(productToDelete.id)
      toast.success(`${productToDelete.name} deleted successfully.`)
      setProductToDelete(null)
    } catch (deleteMutationError) {
      toast.error(getApiErrorMessage(deleteMutationError, 'Unable to delete product'))
    }
  }

  const handleAddToCart = async (product) => {
    if (addToCart.isPending) {
      return
    }

    setAddingProductId(product.id)

    try {
      await addToCart.mutateAsync({ product_id: product.id, quantity: 1 })
      toast.success(`${product.name} added to cart.`)
    } catch (cartError) {
      toast.error(getApiErrorMessage(cartError, 'Unable to add product to cart'))
    } finally {
      setAddingProductId(null)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-lg font-black text-white shadow-lg shadow-slate-200">
              PM
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
                Product Management
              </p>
              <h1 className="text-xl font-bold text-slate-950">Products</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
              {user?.username}
            </span>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <CartIcon />
              Cart
            </Link>
            <Link
              to="/products/add"
              className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-200 transition hover:bg-indigo-700"
            >
              Add Product
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <motion.section
        className="mx-auto max-w-7xl px-4 py-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <div className="mb-8 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-950">Products</h2>
              <p className="mt-1 text-sm text-slate-500">{products.length} total</p>
            </div>

            <div className="w-full md:max-w-md">
              <label className="sr-only" htmlFor="search">
                Search products
              </label>
              <input
                id="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                placeholder="Search products..."
              />
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center rounded-[2rem] border border-slate-200 bg-white p-10 shadow-sm">
            <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
            <span className="font-medium text-slate-700">Loading products...</span>
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {getApiErrorMessage(error, 'Unable to load products')}
          </div>
        )}

        {!isLoading && !isError && (
          <ProductList
            products={products}
            currentUser={user}
            addingProductId={addingProductId}
            onAddToCart={handleAddToCart}
            onDelete={setProductToDelete}
          />
        )}
      </motion.section>

      <DeleteModal
        product={productToDelete}
        isDeleting={deleteProduct.isPending}
        onClose={() => {
          setProductToDelete(null)
        }}
        onConfirm={confirmDelete}
      />
    </main>
  )
}

export default Products
