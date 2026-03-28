import type { PageData } from './types.js';

export async function fetchPage(url: string): Promise<PageData> {
  // Normalize URL
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  const start = Date.now();
  let redirectCount = 0;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    redirect: 'follow',
  });

  const fetchTimeMs = Date.now() - start;
  const html = await response.text();

  // Count redirects from response
  if (response.redirected) {
    redirectCount = 1; // fetch API doesn't expose exact count
  }

  const headers: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    headers[key] = value;
  });

  return {
    url,
    html,
    statusCode: response.status,
    fetchTimeMs,
    headers,
    redirectCount,
    finalUrl: response.url,
  };
}
