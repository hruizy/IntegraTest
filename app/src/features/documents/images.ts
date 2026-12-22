import { check, RASTER } from '@/domain/text'

export async function loadImage(src: string) {
  check(RASTER.test(src), 'Cal una imatge PNG, JPEG o WebP.')
  const img = new Image()
  img.src = src
  await img.decode()
  check(img.naturalWidth * img.naturalHeight <= 4e7, 'La imatge és massa gran.')
  return img
}
/** Redueix una imatge a un màxim de 1.800 px i en treu les metadades. */
export async function readPicture(file: File) {
  check(file.size <= 10 * 1024 * 1024, 'Màxim 10 MiB per imatge.')
  const raw = await new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = no; r.readAsDataURL(file) })
  const img = await loadImage(raw)
  const s = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(img.naturalWidth * s))
  canvas.height = Math.max(1, Math.round(img.naturalHeight * s))
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
  return { src: file.type === 'image/jpeg' ? canvas.toDataURL('image/jpeg', 0.9) : canvas.toDataURL('image/png'), w: canvas.width, h: canvas.height }
}
