import { useEffect, useMemo, useState } from 'react'

const formatSize = (size) => `${(size / (1024 * 1024)).toFixed(1)} MB`

const DropZone = ({ title, subtitle, accept, onFiles, children }) => {
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    onFiles(Array.from(event.dataTransfer.files || []))
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border border-dashed p-5 transition ${
        isDragging ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300 bg-slate-50'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-slate-900">{title}</p>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
          Select files
          <input
            type="file"
            multiple
            accept={accept}
            className="sr-only"
            onChange={(event) => {
              onFiles(Array.from(event.target.files || []))
              event.target.value = ''
            }}
          />
        </label>
      </div>
      {children}
    </div>
  )
}

const MediaUpload = ({
  imageFiles,
  videoFiles,
  existingImages = [],
  existingVideos = [],
  allowVideos = true,
  removedImages = [],
  removedVideos = [],
  onAddImages,
  onAddVideos,
  onRemoveImageFile,
  onRemoveVideoFile,
  onRemoveExistingImage,
  onRemoveExistingVideo,
  imageError,
  videoError,
}) => {
  const imagePreviews = useMemo(
    () => imageFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [imageFiles],
  )
  const videoPreviews = useMemo(
    () => videoFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [videoFiles],
  )

  useEffect(() => {
    return () => imagePreviews.forEach((preview) => URL.revokeObjectURL(preview.url))
  }, [imagePreviews])

  useEffect(() => {
    return () => videoPreviews.forEach((preview) => URL.revokeObjectURL(preview.url))
  }, [videoPreviews])

  const visibleImages = useMemo(
    () => existingImages.filter((url) => !removedImages.includes(url)),
    [existingImages, removedImages],
  )
  const visibleVideos = useMemo(
    () => existingVideos.filter((url) => !removedVideos.includes(url)),
    [existingVideos, removedVideos],
  )

  return (
    <div className="space-y-5">
      <DropZone
        title="Product images"
        subtitle="JPG, JPEG, PNG, or WEBP. Minimum 3 images, maximum 10MB each."
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onFiles={onAddImages}
      >
        {(visibleImages.length > 0 || imagePreviews.length > 0) && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleImages.map((url) => (
              <div key={url} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <img src={url} alt="Existing product" className="h-36 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => onRemoveExistingImage(url)}
                  className="w-full px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}
            {imagePreviews.map(({ file, url }, index) => (
              <div key={`${file.name}-${url}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <img src={url} alt={file.name} className="h-36 w-full object-cover" />
                <div className="flex items-center justify-between gap-2 px-3 py-2">
                  <span className="truncate text-xs font-medium text-slate-600">{file.name}</span>
                  <span className="shrink-0 text-xs text-slate-400">{formatSize(file.size)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveImageFile(index)}
                  className="w-full border-t border-slate-100 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
        {imageError && <p className="mt-3 text-sm font-medium text-red-600">{imageError}</p>}
      </DropZone>

      {allowVideos && (
        <DropZone
          title="Product videos"
          subtitle="Optional MP4, MOV, or WEBM files. Maximum 100MB each."
          accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
          onFiles={onAddVideos}
        >
          {(visibleVideos.length > 0 || videoPreviews.length > 0) && (
            <div className="mt-5 grid gap-3 lg:grid-cols-2">
              {visibleVideos.map((url) => (
                <div key={url} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <video src={url} controls className="aspect-video w-full bg-slate-950 object-contain" />
                  <button
                    type="button"
                    onClick={() => onRemoveExistingVideo(url)}
                    className="w-full px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {videoPreviews.map(({ file, url }, index) => (
                <div key={`${file.name}-${url}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <video src={url} controls className="aspect-video w-full bg-slate-950 object-contain" />
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="truncate text-xs font-medium text-slate-600">{file.name}</span>
                    <span className="shrink-0 text-xs text-slate-400">{formatSize(file.size)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveVideoFile(index)}
                    className="w-full border-t border-slate-100 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
          {videoError && <p className="mt-3 text-sm font-medium text-red-600">{videoError}</p>}
        </DropZone>
      )}
    </div>
  )
}

export default MediaUpload
