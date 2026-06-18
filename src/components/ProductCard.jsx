import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const formatDate = (date) => {
  if (!date) {
    return 'Not available'
  }

  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const ProductCard = ({ product, isAddingToCart, onAddToCart, onDelete }) => {
  const images = product.images || []
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    if (images.length <= 1) {
      return undefined
    }

    const interval = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % images.length)
    }, 2800)

    return () => window.clearInterval(interval)
  }, [images.length])

  return (
    <motion.article
      layout
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-xl"
    >
      <Link to={`/products/${product.id}`} className="relative block overflow-hidden bg-slate-100">
        {images.length > 0 ? (
          <div className="relative aspect-[4/3] bg-slate-100">
            {images.map((image, index) => (
              <img
                key={image}
                src={image}
                alt={product.name}
                className={`absolute inset-0 h-full w-full object-contain p-2 transition duration-700 ${
                  index === activeImage ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}
          </div>
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 text-sm font-semibold text-slate-400">
            No image
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/80 to-transparent p-4">
          <span className="rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-slate-950">
            &#8377;{product.price}
          </span>
          {images.length > 1 && (
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-700">
              {activeImage + 1}/{images.length}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-500">
              Product
            </p>
            <h3 className="mt-2 text-xl font-bold text-slate-950">{product.name}</h3>
          </div>
        </div>

        <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
          {product.description}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Created {formatDate(product.createdAt || product.created_at)}
          </p>
          {product.videos?.length > 0 && (
            <span className="text-xs font-semibold text-indigo-600">
              {product.videos.length} video{product.videos.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={isAddingToCart}
          onClick={() => onAddToCart(product)}
          className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isAddingToCart && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {isAddingToCart ? 'Adding...' : 'Add To Cart'}
        </button>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <Link
            to={`/products/${product.id}`}
            className="rounded-2xl border border-slate-200 px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            View
          </Link>
          <Link
            to={`/products/edit/${product.id}`}
            className="rounded-2xl border border-slate-200 px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={() => onDelete(product)}
            className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </motion.article>
  )
}

export default ProductCard
