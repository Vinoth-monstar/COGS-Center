import type { ReactNode } from 'react'
import { HeadContent, Link, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { createIsomorphicFn } from '@tanstack/react-start'
import { getRequestUrl } from '@tanstack/react-start/server'
import { SiteHeader, SiteFooter } from '@/components/site-shell'
import { seoConfig, seoHead } from '@/lib/monstarx/seo'

import appCss from '../styles.css?url'

const requestOrigin = createIsomorphicFn()
  .server(() => getRequestUrl().origin)
  .client(() => window.location.origin)

export const Route = createRootRoute({
  // Titles, descriptions, social cards and structured data for every page come from the SEO/GEO tab
  // (src/seo.config.ts), managed through the owner's SEO/GEO settings.
  head: (ctx) => {
    const seo = seoHead(ctx)
    // Until a production domain is set, resolve the owner's image against the preview serving this page.
    for (const tag of seo.meta) {
      if ((tag.property === 'og:image' || tag.name === 'twitter:image') && tag.content?.startsWith('/')) {
        tag.content = new URL(tag.content, requestOrigin()).href
      }
    }
    const image = seo.meta.find(tag => tag.property === 'og:image')?.content
    const alt = seo.meta.find(tag => tag.property === 'og:image:alt')?.content
    if (alt) seo.meta.push({ name: 'twitter:image:alt', content: alt })
    if (image && new URL(image).pathname === '/cogs-centre.jpg') {
      seo.meta.push(
        { property: 'og:image:type', content: 'image/jpeg' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
      )
    }
    return {
      ...seo,
      links: [
        ...seo.links,
        { rel: 'icon', href: '/favicon.ico', sizes: '16x16 32x32 48x48 64x64' },
        { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'stylesheet', href: appCss },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap' },
      ],
    }
  },
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang={seoConfig.locale || 'en'}>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-white text-ink antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  return <><SiteHeader /><Outlet /><SiteFooter /></>
}

function NotFound() {
  return (
    <main id="main" className="flex min-h-[60vh] items-center justify-center p-8 text-center">
      <div>
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="mt-2 text-slate">Let’s get you back to a good place to start.</p>
        <Link to="/" className="button button-blue mt-6">Back to COGS Centre</Link>
      </div>
    </main>
  )
}
