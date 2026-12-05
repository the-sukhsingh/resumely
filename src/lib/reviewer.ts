export const REVIEWER_EMAIL = 'mcp-review@theaicompany.org';

// Keep authentication callbacks on this origin, including nested OAuth queries.
export function reviewerReturnPath(value: unknown) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || [...value].some(char => char === '\\' || char.charCodeAt(0) <= 32)) return '/resume';
  const url = new URL(value, 'https://resumely.tech');
  return url.origin === 'https://resumely.tech' ? url.pathname + url.search : '/resume';
}
