import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/favicon.ico')({
  server: {
    handlers: {
      GET: async () => {
        const { brandImage } = await import('@/lib/brand-image.server')
        const { default: artwork } = await import('@/assets/brand/favicon.ico.b64?raw')
        return brandImage(artwork, 'image/x-icon')
      },
    },
  },
})
