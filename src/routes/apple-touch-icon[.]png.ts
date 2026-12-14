import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/apple-touch-icon.png')({
  server: {
    handlers: {
      GET: async () => {
        const { brandImage } = await import('@/lib/brand-image.server')
        const { default: artwork } = await import('@/assets/brand/apple-touch-icon.png.b64?raw')
        return brandImage(artwork, 'image/png')
      },
    },
  },
})
