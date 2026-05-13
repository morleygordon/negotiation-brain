/**
 * Rasterize public/favicon.svg into PWA + Apple touch PNGs (run after changing the favicon).
 */
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = join(__dirname, '..', 'public')
const svgPath = join(publicDir, 'favicon.svg')
/** Match manifest `background_color` — letterboxed padding for non-square art */
const background = '#0b0a12'

async function writeIcon(sizePx, outName) {
  await sharp(svgPath, { density: 480 })
    .resize(sizePx, sizePx, {
      fit: 'contain',
      background,
      kernel: sharp.kernel.lanczos3,
    })
    .png({ compressionLevel: 9 })
    .toFile(join(publicDir, outName))
}

await writeIcon(192, 'pwa-192.png')
await writeIcon(512, 'pwa-512.png')
await writeIcon(180, 'apple-touch-icon.png')
console.log('Wrote public/pwa-192.png, pwa-512.png, apple-touch-icon.png from favicon.svg')
