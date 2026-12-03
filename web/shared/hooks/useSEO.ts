import { useEffect } from 'react'

interface UseSEOProps {
  title: string
  description: string
  keywords: string
  noindex?: boolean
  jsonLd?: Record<string, unknown>
}

export function useSEO({ title, description, keywords, noindex = false, jsonLd }: UseSEOProps) {
  useEffect(() => {
    document.title = title

    setMeta('description', description)
    setMeta('keywords', keywords)

    if (noindex) {
      setMeta('robots', 'noindex, nofollow')
    } else {
      setMeta('robots', 'index, follow')
    }

    setMetaProperty('og:title', title)
    setMetaProperty('og:description', description)

    if (jsonLd) {
      const existing = document.getElementById('json-ld-schema')
      if (existing) {
        existing.textContent = JSON.stringify(jsonLd)
      } else {
        const script = document.createElement('script')
        script.id = 'json-ld-schema'
        script.type = 'application/ld+json'
        script.textContent = JSON.stringify(jsonLd)
        document.head.appendChild(script)
      }
    }

    return () => {
      const script = document.getElementById('json-ld-schema')
      if (script) script.remove()
    }
  }, [title, description, keywords, noindex, jsonLd])
}

function setMeta(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.name = name
    document.head.appendChild(el)
  }
  el.content = content
}

function setMetaProperty(property: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('property', property)
    document.head.appendChild(el)
  }
  el.content = content
}
