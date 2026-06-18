import { motion } from 'framer-motion'

const CartSummary = ({ totalItems, grandTotal }) => (
  <motion.aside
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.08, duration: 0.25 }}
    className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24"
  >
    <p className="text-sm font-semibold text-indigo-600">Order Summary</p>
    <h2 className="mt-2 text-2xl font-bold text-slate-950">Cart Total</h2>

    <div className="mt-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <span className="text-slate-500">Items</span>
        <span className="font-bold text-slate-950">{totalItems}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-slate-500">Grand Total</span>
        <span className="text-2xl font-bold text-slate-950">&#8377;{grandTotal}</span>
      </div>
    </div>

    <button
      type="button"
      className="mt-7 w-full rounded-2xl bg-slate-950 px-5 py-3 font-semibold text-white shadow-lg shadow-slate-200 transition hover:bg-indigo-700"
    >
      Checkout
    </button>
    <p className="mt-3 text-center text-xs text-slate-400">Checkout button is UI only.</p>
  </motion.aside>
)

export default CartSummary
