import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import { Navigation, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

import { getApiErrorMessage } from '../api/axios'
import { useToast } from '../context/ToastContext'
import { useAddToCart } from '../hooks/useAddToCart'
import { useProduct } from '../hooks/useProduct'

const formatDate = (date) => {
  if (!date) {
    return 'Not available'
  }

  return new Date(date).toLocaleString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const ProductDetails = () => {
  const { id } = useParams()
  const toast = useToast()
  const { data: product, isLoading, isError, error } = useProduct(id)
  const addToCart = useAddToCart()
  const [activeImage, setActiveImage] = useState(0)
  const imageSwiperRef = useRef(null)
  const images = product?.images || []
  const videos = product?.videos || []

  const handleAddToCart = async () => {
    if (!product || addToCart.isPending) {
      return
    }

    try {
      await addToCart.mutateAsync({ product_id: product.id, quantity: 1 })
      toast.success(`${product.name} added to cart.`)
    } catch (errorToShow) {
      toast.error(getApiErrorMessage(errorToShow, 'Unable to add product to cart'))
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <motion.section
        className="mx-auto max-w-7xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <Link className="text-sm font-semibold text-indigo-600 hover:text-indigo-700" to="/products">
          &larr; Back to products
        </Link>

        {isLoading && (
          <div className="mt-6 flex items-center justify-center rounded-[2rem] border border-slate-200 bg-white p-10 shadow-sm">
            <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
            <span className="font-medium text-slate-700">Loading product details...</span>
          </div>
        )}

        {isError && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {getApiErrorMessage(error, 'Unable to load product')}
          </div>
        )}

        {product && (
          <div className="mt-6 space-y-8">
            <section className="grid gap-8 rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.65fr)] lg:items-start">
              <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50">
                {images.length > 0 ? (
                  <>
                    <Swiper
                      modules={[Navigation, Pagination]}
                      navigation
                      pagination={{ clickable: true }}
                      onSwiper={(swiper) => {
                        imageSwiperRef.current = swiper
                      }}
                      onSlideChange={(swiper) => setActiveImage(swiper.activeIndex)}
                      className="bg-slate-50"
                    >
                      {images.map((image) => (
                        <SwiperSlide key={image}>
                          <img
                            src={image}
                            alt={product.name}
                            className="aspect-[4/3] w-full object-contain p-4 md:aspect-video md:p-8"
                          />
                        </SwiperSlide>
                      ))}
                    </Swiper>

                    {images.length > 1 && (
                      <div className="border-t border-slate-200 bg-white p-4">
                        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-5">
                        {images.map((image, index) => (
                          <button
                            type="button"
                            key={image}
                            onClick={() => imageSwiperRef.current?.slideTo(index)}
                            className={`overflow-hidden rounded-2xl border bg-white transition ${
                              activeImage === index
                                ? 'border-indigo-500 ring-4 ring-indigo-100'
                                : 'border-slate-200 hover:border-indigo-200'
                            }`}
                          >
                            <img src={image} alt="" className="aspect-square w-full object-cover" />
                          </button>
                        ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex aspect-video items-center justify-center bg-slate-100 text-sm font-semibold text-slate-400">
                    No product images available
                  </div>
                )}
              </div>

              <aside className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">
                    In stock
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    Editable
                  </span>
                </div>

                <h1 className="mt-5 text-3xl font-bold text-slate-950 sm:text-4xl">{product.name}</h1>
                <p className="mt-3 text-sm font-medium text-slate-500">
                  Created {formatDate(product.createdAt || product.created_at)}
                </p>

                <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-500">Product Price</p>
                  <div className="mt-2 flex items-end justify-between gap-4">
                    <p className="text-4xl font-bold tracking-tight text-slate-950">&#8377;{product.price}</p>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                      Cloud media
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-3 rounded-[1.5rem] border border-slate-200 p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-600" />
                    <div>
                      <p className="font-semibold text-slate-950">High-resolution gallery</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        Swipe through product visuals and inspect each item from the thumbnail strip.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-600" />
                    <div>
                      <p className="font-semibold text-slate-950">Secure cloud delivery</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        Media is served from Cloudinary for fast, reliable viewing.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    disabled={addToCart.isPending}
                    onClick={handleAddToCart}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-semibold text-white shadow-lg shadow-slate-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {addToCart.isPending && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    )}
                    {addToCart.isPending ? 'Adding...' : 'Add To Cart'}
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to={`/products/edit/${product.id}`}
                      className="rounded-2xl border border-slate-200 px-5 py-3 text-center font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      Edit Product
                    </Link>
                    <Link
                      to="/products"
                      className="rounded-2xl border border-slate-200 px-5 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Back
                    </Link>
                  </div>
                </div>
              </aside>
            </section>

            <section>
              <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
                  <p className="text-sm font-semibold text-indigo-600">Product Story</p>
                  <h2 className="mt-1 text-2xl font-bold text-slate-950">Description</h2>
                </div>
                <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                  <p className="whitespace-pre-wrap text-base leading-8 text-slate-600">
                    {product.description}
                  </p>
                  <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                    <h3 className="font-bold text-slate-950">What you can do</h3>
                    <div className="mt-4 space-y-3 text-sm text-slate-600">
                      <p className="rounded-2xl bg-white px-4 py-3">View the full gallery before adding to cart.</p>
                      <p className="rounded-2xl bg-white px-4 py-3">Use video previews when available.</p>
                      <p className="rounded-2xl bg-white px-4 py-3">Registered users can edit media and details anytime.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {videos.length > 0 && (
              <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-1 border-b border-slate-200 bg-slate-50 px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-indigo-600">Motion Preview</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-950">Product Videos</h2>
                    <p className="mt-1 text-sm text-slate-500">Preview all uploaded product videos.</p>
                  </div>
                  <span className="text-sm font-semibold text-indigo-600">
                    {videos.length} video{videos.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="grid gap-5 p-6 lg:grid-cols-2">
                  {videos.map((video) => (
                    <video
                      key={video}
                      src={video}
                      controls
                      className="aspect-video w-full rounded-2xl bg-slate-950 object-contain"
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </motion.section>
    </main>
  )
}

export default ProductDetails
