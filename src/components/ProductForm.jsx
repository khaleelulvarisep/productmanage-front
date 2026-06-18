import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'

import MediaUpload from './MediaUpload'

const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp']
const VIDEO_EXTENSIONS = ['mp4', 'mov', 'webm']
const IMAGE_MAX_SIZE = 10 * 1024 * 1024
const VIDEO_MAX_SIZE = 100 * 1024 * 1024
const MIN_IMAGE_COUNT = 3

const validateFiles = (files, allowedExtensions, maxSize, mediaType) => {
  const invalidType = files.find((file) => {
    const extension = file.name.split('.').pop()?.toLowerCase()
    return !allowedExtensions.includes(extension)
  })

  if (invalidType) {
    return `${invalidType.name} is not an allowed ${mediaType} format.`
  }

  const oversized = files.find((file) => file.size > maxSize)
  if (oversized) {
    return `${oversized.name} exceeds the ${maxSize / (1024 * 1024)}MB ${mediaType} limit.`
  }

  return ''
}

const ProductForm = ({
  initialValues,
  isSubmitting,
  submitLabel,
  onSubmit,
  apiError,
  uploadProgress = 0,
  allowVideos = true,
}) => {
  const [imageFiles, setImageFiles] = useState([])
  const [videoFiles, setVideoFiles] = useState([])
  const [removedImages, setRemovedImages] = useState([])
  const [removedVideos, setRemovedVideos] = useState([])
  const [replaceMedia, setReplaceMedia] = useState(false)
  const [mediaErrors, setMediaErrors] = useState({ images: '', videos: '' })
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      price: '',
      description: '',
      ...initialValues,
    },
  })

  useEffect(() => {
    if (initialValues) {
      reset({
        name: initialValues.name || '',
        price: initialValues.price || '',
        description: initialValues.description || '',
      })
    }
  }, [initialValues, reset])

  const existingImages = useMemo(() => initialValues?.images || [], [initialValues])
  const existingVideos = useMemo(() => initialValues?.videos || [], [initialValues])

  const activeExistingImages = replaceMedia
    ? []
    : existingImages.filter((url) => !removedImages.includes(url))
  const activeExistingVideos = replaceMedia
    ? []
    : existingVideos.filter((url) => !removedVideos.includes(url))

  const addImages = (files) => {
    const error = validateFiles(files, IMAGE_EXTENSIONS, IMAGE_MAX_SIZE, 'image')
    setMediaErrors((current) => ({ ...current, images: error }))
    if (!error) {
      setImageFiles((current) => [...current, ...files])
    }
  }

  const addVideos = (files) => {
    const error = validateFiles(files, VIDEO_EXTENSIONS, VIDEO_MAX_SIZE, 'video')
    setMediaErrors((current) => ({ ...current, videos: error }))
    if (!error) {
      setVideoFiles((current) => [...current, ...files])
    }
  }

  const submitForm = (values) => {
    const imageCount = activeExistingImages.length + imageFiles.length
    if (imageCount < MIN_IMAGE_COUNT) {
      setMediaErrors((current) => ({
        ...current,
        images: `At least ${MIN_IMAGE_COUNT} product images are required.`,
      }))
      return
    }

    const formData = new FormData()
    formData.append('name', values.name.trim())
    formData.append('price', values.price)
    formData.append('description', values.description.trim())
    formData.append('replace_media', replaceMedia ? 'true' : 'false')
    imageFiles.forEach((file) => formData.append('images[]', file))
    if (allowVideos) {
      videoFiles.forEach((file) => formData.append('videos[]', file))
    }
    formData.append('remove_images', JSON.stringify(removedImages))
    formData.append('remove_videos', JSON.stringify(allowVideos ? removedVideos : []))

    onSubmit(formData)
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(submitForm)}>
      {apiError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {apiError}
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="name">
          Product Name
        </label>
        <input
          id="name"
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          placeholder="Laptop"
          {...register('name', {
            required: 'Product name is required',
          })}
        />
        {errors.name && <p className="mt-2 text-sm text-red-600">{errors.name.message}</p>}
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="price">
          Price
        </label>
        <input
          id="price"
          type="number"
          step="0.01"
          min="0"
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          placeholder="999.99"
          {...register('price', {
            required: 'Price is required',
            valueAsNumber: true,
            validate: (value) => Number(value) > 0 || 'Price must be greater than 0',
          })}
        />
        {errors.price && <p className="mt-2 text-sm text-red-600">{errors.price.message}</p>}
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          rows="6"
          className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          placeholder="Describe this product..."
          {...register('description', {
            required: 'Description is required',
            minLength: {
              value: 10,
              message: 'Description must be at least 10 characters long',
            },
          })}
        />
        {errors.description && (
          <p className="mt-2 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {initialValues && (
        <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={replaceMedia}
            onChange={(event) => {
              setReplaceMedia(event.target.checked)
              setRemovedImages([])
              setRemovedVideos([])
            }}
            className="h-4 w-4 accent-indigo-600"
          />
          Replace all existing media with newly selected files
        </label>
      )}

      <MediaUpload
        imageFiles={imageFiles}
        videoFiles={videoFiles}
        existingImages={activeExistingImages}
        existingVideos={activeExistingVideos}
        allowVideos={allowVideos}
        removedImages={[]}
        removedVideos={[]}
        onAddImages={addImages}
        onAddVideos={addVideos}
        onRemoveImageFile={(index) =>
          setImageFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))
        }
        onRemoveVideoFile={(index) =>
          setVideoFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))
        }
        onRemoveExistingImage={(url) => setRemovedImages((current) => [...current, url])}
        onRemoveExistingVideo={(url) => setRemovedVideos((current) => [...current, url])}
        imageError={mediaErrors.images}
        videoError={mediaErrors.videos}
      />

      {isSubmitting && uploadProgress > 0 && (
        <div className="rounded-2xl bg-slate-100 p-3">
          <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700">
            <span>Uploading media</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          to="/products"
          className="rounded-2xl border border-slate-200 px-5 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default ProductForm
