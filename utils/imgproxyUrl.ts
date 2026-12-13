const IMGPROXY_HOSTNAME = 'img.pplethai.org';

/** True when `url` is already an img.pplethai.org URL and must not be proxied again. */
export function isImgproxyUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      parsed.hostname === IMGPROXY_HOSTNAME;
  } catch {
    return false;
  }
}

/**
 * Prefix `source` with an imgproxy base.
 * Already-proxied URLs are returned trimmed and are not encoded or wrapped.
 * Other URLs are appended as-is, or percent-encoded when `encode` is set.
 */
export function toImgproxyUrl(source: string, base: string, encode = false): string {
  if (isImgproxyUrl(source)) return source.trim();
  return `${base}${encode ? encodeURIComponent(source) : source}`;
}

export function mpThumbnailUrl(source: string): string {
  return toImgproxyUrl(source, 'https://img.pplethai.org/unsafe/rs:fit:800:8000:1/plain/');
}

/** MPProfile's image URL: keep Drive thumbnails, and do not re-encode an imgproxy URL. */
export function mpProfileImageUrl(url: string): string {
  if (!url) return '';
  if (isImgproxyUrl(url)) return url.trim();

  if (url.includes('drive.google.com')) {
    const fileId = url.match(/[-\w]{25,}/);
    if (fileId) {
      return `https://drive.google.com/thumbnail?id=${fileId[0]}&sz=w300`;
    }
  }

  if (url.includes('storage.googleapis.com')) {
    return toImgproxyUrl(url, 'https://img.pplethai.org/unsafe/rs:fit:1000:1000:1/plain/', true);
  }

  return url;
}
