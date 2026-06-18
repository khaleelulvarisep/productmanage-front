import { motion } from 'framer-motion'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'

import { getApiErrorMessage } from '../api/axios'
import ProductForm from '../components/ProductForm'
import { useToast } from '../context/ToastContext'
import { useProduct } from '../hooks/useProduct'
import { useUpdateProduct } from '../hooks/useUpdateProduct'

const EditProduct = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { data: product, isLoading, isError, error } = useProduct(id)
  const updateProduct = useUpdateProduct()
  const [apiError, setApiError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleSubmit = async (values) => {
    setApiError('')
    setUploadProgress(0)

    try {
      await updateProduct.mutateAsync({
        id,
        product: values,
        onUploadProgress: (event) => {
          if (event.total) {
            setUploadProgress(Math.round((event.loaded * 100) / event.total))
          }
        },
      })
      toast.success('Product updated successfully.')
      setTimeout(() => navigate('/products', { replace: true }), 700)
    } catch (updateError) {
      const message = getApiErrorMessage(updateError, 'Unable to update product')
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
            Edit Product
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Update Product</h1>
          <p className="mt-2 text-slate-500">Modify product information and save changes.</p>

          {isLoading && (
            <div className="mt-8 flex items-center rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
              <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
              Loading product...
            </div>
          )}

          {isError && (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
              {getApiErrorMessage(error, 'Unable to load product')}
            </div>
          )}

          {product && (
            <div className="mt-8">
              <ProductForm
                key={product.id}
                initialValues={product}
                submitLabel="Update Product"
                isSubmitting={updateProduct.isPending}
                onSubmit={handleSubmit}
                apiError={apiError}
                uploadProgress={uploadProgress}
              />
            </div>
          )}
        </div>
      </motion.section>
    </main>
  )
}

export default EditProduct
