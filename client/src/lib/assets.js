const apiRoot = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '');

/**
 * Uploaded files are stored as `/uploads/...` paths. In development Vite proxies
 * them; when the API is hosted separately we resolve them against its origin.
 */
export const assetUrl = (source) => {
  if (!source) return '';
  if (/^(https?:|data:|blob:)/i.test(source)) return source;
  if (!apiRoot) return source;
  return `${apiRoot}${source.startsWith('/') ? '' : '/'}${source}`;
};
