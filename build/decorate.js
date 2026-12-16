// Runs the page generators (what docu.js used to build in the browser).
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { convertSymbols } from './symbols.js';
import { wrapSections } from './sections.js';
import { demoteHeadings } from './headings.js';
import { addChrome } from './chrome.js';
import { addNav } from './nav.js';

// `import 'cheerio'` takes ~half a second because its main entry also loads undici (an HTTP client, for
// cheerio.fromURL) which we never use. load-parse.js is the exact same parser + load() without that.
// If cheerio ever moves that file, we fall back to the normal import.
async function loadCheerio() {
  try {
    const dir = path.dirname(createRequire(import.meta.url).resolve('cheerio/package.json'));
    const mod = await import(pathToFileURL(path.join(dir, 'dist', 'esm', 'load-parse.js')).href);
    if (typeof mod.load === 'function') return mod;
  } catch {}
  return import('cheerio');
}
const cheerio = await loadCheerio();

// info = { trail, node, navTree, ... }
export function decoratePage(html, info) {
  const $ = cheerio.load(html);
  if ($('#content').length !== 1) throw new Error('expected exactly one #content element');

  // sections are the ["Title", "id"] arrays after the meta object (parent pages have none)
  const sectionIds = Array.isArray(info.node)
    ? info.node.slice(1).filter(Array.isArray).map((s) => s[1])
    : [];

  convertSymbols($);
  wrapSections($, sectionIds);   // works on the source heading levels, so it runs before demoting
  demoteHeadings($);             // h1 -> h2, h2 -> h3, h3 -> h4
  addChrome($, info);            // title (the only h1), home/tab buttons, mini nav, footer
  addNav($, info);               // side nav

  const out = $.html();
  return /^\s*<!doctype/i.test(out) ? out : `<!DOCTYPE html>\n${out}`;
}