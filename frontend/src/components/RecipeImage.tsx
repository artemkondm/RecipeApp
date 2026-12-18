import { useState } from 'react'
import { imageUrl } from '../utils/image.ts'

const layouts = {
  card: {
    frame: 'aspect-[4/3] w-full',
    photo: 'h-full w-full object-cover',
    placeholder: 'h-full',
  },
  cover: {
    frame: 'aspect-[4/3] max-h-[27rem] w-full rounded-box',
    photo: 'absolute inset-0 h-full w-full object-contain',
    placeholder: 'absolute inset-0',
  },
  step: {
    frame: 'mb-2 w-fit max-w-full rounded-box',
    photo: 'block h-auto max-h-80 max-w-full object-contain',
    placeholder: 'min-h-24 px-4',
  },
}

type ImageVariant = keyof typeof layouts

export function RecipeImage({
  image,
  title,
  variant = 'card',
}: {
  image: string | null
  title: string
  variant?: ImageVariant
}) {
  const src = imageUrl(image)

  return <Photo key={src} src={src} title={title} variant={variant} />
}

function Photo({
  src,
  title,
  variant,
}: {
  src: string | null
  title: string
  variant: ImageVariant
}) {
  const [broken, setBroken] = useState(false)
  const layout = layouts[variant]

  return (
    <div className={`relative overflow-hidden bg-base-200 ${layout.frame}`}>
      {src && !broken ? (
        <img
          src={src}
          alt={title}
          className={layout.photo}
          loading={variant === 'cover' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setBroken(true)}
        />
      ) : (
        <div className={`grid place-items-center text-center text-sm text-base-content/70 ${layout.placeholder}`}>
          {broken ? 'Фото не загрузилось' : 'Фото пока нет'}
        </div>
      )}
    </div>
  )
}
