import { CanvasTexture, SRGBColorSpace } from 'three'
import { previewUrl } from './stops.js'

// The HTML viewer uses the original image. Limit GPU memory on smaller devices.
export async function screenTexture(id, compact) {
  const image = new Image()
  image.src = previewUrl(id)
  await image.decode()
  const scale = Math.min(1, (compact ? 768 : 1280) / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
