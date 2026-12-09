export interface SeoPayload {
  title: string;
  description: string;
  jsonLd?: Record<string, unknown> | null;
}

export function applyPageSeo({ title, description, jsonLd }: SeoPayload) {
  document.title = title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);

  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = window.location.origin + window.location.pathname;

  const existingDynamic = document.getElementById('bts-page-jsonld');
  if (jsonLd) {
    const script = existingDynamic || document.createElement('script');
    script.id = 'bts-page-jsonld';
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(jsonLd);
    if (!existingDynamic) document.head.appendChild(script);
  } else if (existingDynamic) {
    existingDynamic.remove();
  }
}
