export function imageUrl(image: string | null) {
  if (!image) return null
  if (image.startsWith('http://') || image.startsWith('https://')) return image

  const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
  return `${base}${image.startsWith('/') ? image : `/${image}`}`
}
