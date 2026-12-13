import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://underfit.io'
  const routes: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/pylos', priority: 0.9 },
    { path: '/security', priority: 0.4 },
    { path: '/privacy', priority: 0.2 },
    { path: '/terms', priority: 0.2 },
  ]
  return routes.map(({ path, priority }) => ({
    url: `${base}${path}`,
    changeFrequency: 'monthly' as const,
    priority,
  }))
}
