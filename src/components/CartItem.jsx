import { motion } from 'framer-motion'

const CartItem = ({ item, isUpdating, onIncrease, onDecrease, onRemove }) => {
  const product = item.product
  const image = product.images?.[0]
  const canDecrease = item.quantity > 1

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.22 }}
      className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm"
    >
      <div className="grid gap-5 p-4 sm:grid-cols-[140px_minmax(0,1fr)] sm:p-5">
        <div className="overflow-hidden rounded-[1.25rem] bg-slate-100">
          {image ? (
            <img
              src={image}
              alt={product.name}
              className="aspect-square h-full w-full object-contain p-2"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-sm font-semibold text-slate-400">
              No image
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-500">
                Cart Item
              </p>
              <h3 className="mt-2 truncate text-xl font-bold text-slate-950">{product.name}</h3>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                {product.description}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 px-4 py-3 lg:text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Subtotal</p>
              <p className="mt-1 text-xl font-bold text-slate-950">&#8377;{item.subtotal}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Price</p>
              <p className="mt-1 font-bold text-slate-950">&#8377;{product.price}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Quantity</p>
              <div className="mt-2 inline-flex items-center rounded-2xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  disabled={!canDecrease || isUpdating}
                  onClick={onDecrease}
                  className="px-3 py-2 font-bold text-slate-700 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  -
                </button>
                <span className="min-w-10 px-2 text-center font-bold text-slate-950">{item.quantity}</span>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={onIncrease}
                  className="px-3 py-2 font-bold text-slate-700 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={isUpdating}
              onClick={onRemove}
              className="rounded-2xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export default CartItem
