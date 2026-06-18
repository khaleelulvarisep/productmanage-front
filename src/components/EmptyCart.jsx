import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const EmptyCart = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.96 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.25 }}
    className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm"
  >
    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-slate-950 text-3xl font-black text-white">
      0
    </div>
    <h2 className="mt-5 text-2xl font-bold text-slate-950">Your cart is empty</h2>
    <p className="mx-auto mt-2 max-w-md text-slate-500">
      Browse products and add items to build your cart.
    </p>
    <Link
      to="/products"
      className="mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 font-semibold text-white shadow-lg shadow-slate-200 transition hover:bg-indigo-700"
    >
      Continue Shopping
    </Link>
  </motion.div>
)

export default EmptyCart
