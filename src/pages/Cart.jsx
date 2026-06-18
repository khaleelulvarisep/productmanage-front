import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { getApiErrorMessage } from '../api/axios'
import CartItem from '../components/CartItem'
import CartSummary from '../components/CartSummary'
import DeleteModal from '../components/DeleteModal'
import EmptyCart from '../components/EmptyCart'
import { useToast } from '../context/ToastContext'
import { useCart } from '../hooks/useCart'
import { useRemoveFromCart } from '../hooks/useRemoveFromCart'
import { useUpdateCart } from '../hooks/useUpdateCart'

const Cart = () => {
  const toast = useToast()
  const { data, isLoading, isError, error } = useCart()
  const updateCart = useUpdateCart()
  const removeFromCart = useRemoveFromCart()
  const [itemToRemove, setItemToRemove] = useState(null)

  const items = data?.items || []
  const totalItems = items.reduce((total, item) => total + item.quantity, 0)
  const grandTotal = data?.grand_total || '0.00'

  const updateQuantity = async (item, quantity) => {
    if (quantity < 1) {
      return
    }

    try {
      await updateCart.mutateAsync({
        product_id: item.product.id,
        quantity,
      })
      toast.success(`${item.product.name} quantity updated to ${quantity}.`)
    } catch (updateError) {
      toast.error(getApiErrorMessage(updateError, 'Unable to update cart'))
    }
  }

  const confirmRemove = async () => {
    if (!itemToRemove) {
      return
    }

    try {
      await removeFromCart.mutateAsync({ product_id: itemToRemove.product.id })
      toast.success(`${itemToRemove.product.name} removed from cart.`)
      setItemToRemove(null)
    } catch (removeError) {
      toast.error(getApiErrorMessage(removeError, 'Unable to remove item'))
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
              Checkout
            </p>
            <h1 className="text-xl font-bold text-slate-950">Shopping Cart</h1>
          </div>
          <Link
            to="/products"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            Continue Shopping
          </Link>
        </div>
      </nav>

      <motion.section
        className="mx-auto max-w-7xl px-4 py-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        {isLoading && (
          <div className="flex items-center justify-center rounded-[2rem] border border-slate-200 bg-white p-10 shadow-sm">
            <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
            <span className="font-medium text-slate-700">Loading cart...</span>
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {getApiErrorMessage(error, 'Unable to load cart')}
          </div>
        )}

        {!isLoading && !isError && items.length === 0 && <EmptyCart />}

        {!isLoading && !isError && items.length > 0 && (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
                <h2 className="text-xl font-bold text-slate-950">Cart Items</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {totalItems} item{totalItems > 1 ? 's' : ''} in your cart
                </p>
              </div>

              <div className="space-y-4 p-4">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      isUpdating={updateCart.isPending || removeFromCart.isPending}
                      onIncrease={() => updateQuantity(item, item.quantity + 1)}
                      onDecrease={() => updateQuantity(item, item.quantity - 1)}
                      onRemove={() => setItemToRemove(item)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <CartSummary totalItems={totalItems} grandTotal={grandTotal} />
          </div>
        )}
      </motion.section>

      <DeleteModal
        product={itemToRemove?.product}
        isDeleting={removeFromCart.isPending}
        onClose={() => setItemToRemove(null)}
        onConfirm={confirmRemove}
      />
    </main>
  )
}

export default Cart
