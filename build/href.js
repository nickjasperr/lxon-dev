// Production hrefs (no ".html"). docu.js adds ".html" on localhost at runtime.
export function createHref(path, anchor = '') {
  if (path === '') return anchor === '' ? '/' : '#' + anchor;
  return anchor === '' ? path : path + '#' + anchor;
}

export const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');