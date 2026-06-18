import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { getApiErrorMessage } from '../api/axios'
import ProductForm from '../components/ProductForm'
import { useToast } from '../context/ToastContext'
import { useCreateProduct } from '../hooks/useCreateProduct'

const AddProduct = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const createProduct = useCreateProduct()
  const [apiError, setApiError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleSubmit = async (product) => {
    setApiError('')
    setUploadProgress(0)

    try {
      await createProduct.mutateAsync({
        product,
        onUploadProgress: (event) => {
          if (event.total) {
            setUploadProgress(Math.round((event.loaded * 100) / event.total))
          }
        },
      })
      toast.success('Product created successfully.')
      setTimeout(() => navigate('/products', { replace: true }), 700)
    } catch (error) {
      const message = getApiErrorMessage(error, 'Unable to create product')
      setApiError(message)
      toast.error(message)
    } finally {
      setUploadProgress(0)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <motion.section
        className="mx-auto max-w-3xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <Link className="text-sm font-semibold text-indigo-600 hover:text-indigo-700" to="/products">
          ← Back to products
        </Link>
        <div className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
            New Product
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Add Product</h1>
          <p className="mt-2 text-slate-500">Create a product with name, price, and description.</p>

          <div className="mt-8">
            <ProductForm
              submitLabel="Create Product"
              isSubmitting={createProduct.isPending}
              onSubmit={handleSubmit}
              apiError={apiError}
              uploadProgress={uploadProgress}
              allowVideos={false}
            />
          </div>
        </div>
      </motion.section>
    </main>
  )
}

export default AddProduct
