/**
 * Client-side input sanitization, URL safety checks, and resilient storage helpers.
 */

const SAFE_DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;

/**
 * Trims and strips ASCII control characters while capping maximum length.
 */
export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS_REGEX, '').trim().slice(0, maxLength);
}

/**
 * Validates URLs used inside <img src> tags.
 * Allows https:, http:, safe single-slash relative paths, and safe raster data:image/* URIs.
 * Blocks javascript:, vbscript:, data:text/html, and data:image/svg+xml.
 */
export function sanitizeImageUrl(
  url: unknown,
  options: { allowDataImage?: boolean } = { allowDataImage: true }
): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2_000_000) return undefined;

  if (options.allowDataImage !== false && SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
    return trimmed;
  }

  // Allow safe relative root paths like /image.jpg (block protocol-relative //evil.com)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    if (trimmed.includes('..') || CONTROL_CHARS_REGEX.test(trimmed)) return undefined;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }

  return undefined;
}

/**
 * Validates external or internal navigation URLs used in <a href>.
 * Strictly allows only https:, http:, or single-slash relative paths.
 */
export function sanitizeExternalLink(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return undefined;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    if (trimmed.includes('..') || CONTROL_CHARS_REGEX.test(trimmed)) return undefined;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }

  return undefined;
}

/**
 * Safely parses JSON from localStorage with optional structural validation.
 */
export function safeJsonParse<T>(
  raw: string | null,
  fallback: T,
  validator?: (value: unknown) => value is T
): T {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}
