import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/cogs-centre.jpg')({
  server: {
    handlers: {
      GET: async () => {
        const { brandImage } = await import('@/lib/brand-image.server')
        const { default: artwork } = await import('@/assets/brand/cogs-centre.jpg.b64?raw')
        return brandImage(artwork, 'image/jpeg')
      },
    },
  },
})
