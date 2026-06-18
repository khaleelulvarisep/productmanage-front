import { motion } from 'framer-motion'

import ProductCard from './ProductCard'

const ProductList = ({ products, currentUser, addingProductId, onAddToCart, onDelete }) => {
  if (products.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
        <h3 className="text-xl font-bold text-slate-950">No products found</h3>
        <p className="mt-2 text-slate-500">Add your first product or try a different search term.</p>
      </div>
    )
  }

  return (
    <motion.div
      layout
      className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: 0.06,
          },
        },
      }}
    >
      {products.map((product) => (
        <motion.div
          key={product.id}
          variants={{
            hidden: { opacity: 0, y: 18 },
            show: { opacity: 1, y: 0 },
          }}
        >
          <ProductCard
            product={product}
            currentUser={currentUser}
            isAddingToCart={Number(addingProductId) === Number(product.id)}
            onAddToCart={onAddToCart}
            onDelete={onDelete}
          />
        </motion.div>
      ))}
    </motion.div>
  )
}

export default ProductList
