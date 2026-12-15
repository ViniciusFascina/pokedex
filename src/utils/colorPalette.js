const SWATCH_COUNT = 5
const SAMPLE_SIZE = 64

function toHex(value) {
  return value.toString(16).padStart(2, '0')
}

function rgbToHex(r, g, b) {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

function rgbToHsl(r, g, b) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
  else if (max === gn) h = (bn - rn) / d + 2
  else h = (rn - gn) / d + 4
  return { h: h * 60, s, l }
}

// Agrupa pixels por bucket de matiz/luminosidade (quantização simples) em vez de
// k-means, já que o objetivo é pegar as cores mais representativas do sprite, não
// uma reconstrução fiel da imagem.
function bucketKey(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b)
  if (s < 0.12) {
    return `gray-${Math.round(l * 6)}`
  }
  return `${Math.round(h / 20)}-${Math.round(s * 4)}-${Math.round(l * 4)}`
}

async function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Falha ao carregar imagem: ${src}`))
    image.src = src
  })
}

export async function extractDominantColors(imageUrl, { signal } = {}) {
  const image = await loadImage(imageUrl)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')

  const canvas = document.createElement('canvas')
  canvas.width = SAMPLE_SIZE
  canvas.height = SAMPLE_SIZE
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE)

  const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
  const buckets = new Map()

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3]
    if (alpha < 128) continue

    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    const key = bucketKey(r, g, b)
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 }
    bucket.count += 1
    bucket.r += r
    bucket.g += g
    bucket.b += b
    buckets.set(key, bucket)
  }

  const ranked = Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, SWATCH_COUNT)
    .map((bucket) => ({
      hex: rgbToHex(
        Math.round(bucket.r / bucket.count),
        Math.round(bucket.g / bucket.count),
        Math.round(bucket.b / bucket.count),
      ),
      share: bucket.count,
    }))

  const totalPixels = ranked.reduce((sum, color) => sum + color.share, 0)
  return ranked.map((color) => ({
    hex: color.hex,
    percentage: totalPixels > 0 ? Math.round((color.share / totalPixels) * 100) : 0,
  }))
}
