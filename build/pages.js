// Loads the nav tree, walks it, and turns every source page into a finished page.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { insertPage } from './insert.js';
import { loadLinkRegistry, convertLinks } from './link.js';
import { decoratePage } from './decorate.js';
import { PAGES_DIR, NAV_DIR, NAV_FILES } from './config.js';

let navKey = null;

async function loadNavTree() {
  globalThis.window = globalThis;

  const files = NAV_FILES.map((name) => path.join(NAV_DIR, `${name}.js`));
  for (const file of files) {
    if (!fs.existsSync(file)) throw new Error(`Nav tree file not found: ${file}`);
  }

  // Same files as last time -> reuse what is already loaded (this is the fast path)
  const key = files.map((f) => fs.statSync(f).mtimeMs).join('-');
  if (key === navKey && globalThis.navTree) return globalThis.navTree;

  // Changed (or first load) -> evaluate all of them again, bypassing Node's import cache
  globalThis.navTree = undefined;
  for (const file of files) {
    try {
      await import(`${pathToFileURL(path.resolve(file)).href}?v=${key}`);
    } catch (err) {
      throw new Error(`Failed to load ${file}: ${err.message}`);
    }
  }
  if (!globalThis.navTree || Object.keys(globalThis.navTree).length === 0) {
    throw new Error('window.navTree is empty after loading the nav tree files');
  }
  navKey = key;
  return globalThis.navTree;
}

// Walks the tree and collects every page as { node, meta, name, depth, where, trail }.
//   array  = dead end, meta is the first element
//   object = parent, the object itself is the meta, children are the keys not starting with "_"
function walk(node, trail, found, errors) {
  const where = trail.join(' > ');
  const meta = Array.isArray(node) ? node[0] : node;

  if (!meta || typeof meta !== 'object' || Array.isArray(meta) || typeof meta._url !== 'string') {
    errors.push(`${where}: missing metadata object or _url is not a string`);
    return;
  }

  found.push({ node, meta, name: trail[trail.length - 1], depth: trail.length, where, trail });

  if (!Array.isArray(node)) {
    for (const key of Object.keys(node)) {
      if (!key.startsWith('_')) walk(node[key], [...trail, key], found, errors);
    }
  }
}

// "/keys/string" -> "keys/string", "" -> "index"
function urlToPath(url) {
  return url === '' || url === '/' ? 'index' : url.replace(/^\/+/, '');
}

// Turns one nav tree entry into a finished page. Pushes problems into errors and returns null if it fails.
function renderEntry({ node, meta, name, depth, where, trail }, navTree, registry, errors) {
  const rel = urlToPath(meta._url);

  if (rel.split('/').includes('..')) {
    errors.push(`${where}: url "${meta._url}" contains ".."`);
    return null;
  }

  const src = path.join(PAGES_DIR, `${rel}.html`);
  if (!fs.existsSync(src)) {
    errors.push(`${where}: page file not found (expected ${src})`);
    return null;
  }

  try {
    const info = { name, depth, trail, tab: meta._tab, node, navTree };
    let html = fs.readFileSync(src, 'utf8');
    html = convertLinks(html, registry);   // !! stand-ins -> links
    html = insertPage(html, info);         // head, canvas, content wrapper, scripts
    html = decoratePage(html, info);       // title, nav, footer, sections, symbols
    return { dest: `${rel}.html`, html };
  } catch (err) {
    errors.push(`${where} (${src}): ${err.message}`);
    return null;
  }
}

function abort(errors) {
  return new Error(`Build aborted, docs/ was not touched. ${errors.length} problem(s):\n - ${errors.join('\n - ')}`);
}

// Returns [{ dest: "keys/string.html", html }]. Collects all problems and throws once.
export async function preparePages() {
  if (!fs.existsSync(PAGES_DIR)) throw new Error(`${PAGES_DIR}/ not found`);

  const navTree = await loadNavTree();
  const registry = loadLinkRegistry();
  const found = [];
  const errors = [];

  for (const key of Object.keys(navTree)) walk(navTree[key], [key], found, errors);

  const pages = [];
  const used = new Map();

  for (const entry of found) {
    const rel = urlToPath(entry.meta._url);
    if (used.has(rel)) {
      errors.push(`${entry.where}: url "${entry.meta._url}" is already used by ${used.get(rel)}`);
      continue;
    }
    used.set(rel, entry.where);

    const page = renderEntry(entry, navTree, registry, errors);
    if (page) pages.push(page);
  }

  if (errors.length > 0) throw abort(errors);
  return pages;
}

// Same as preparePages, but only for the one source file (e.g. "pages/values/text/string.html").
// Returns [{ dest, html }] with a single page, or throws like preparePages does.
export async function preparePage(file) {
  const rel = path.relative(PAGES_DIR, file).replaceAll('\\', '/').replace(/\.html$/, '');

  const navTree = await loadNavTree();
  const registry = loadLinkRegistry();
  const found = [];
  for (const key of Object.keys(navTree)) walk(navTree[key], [key], found, []);

  const entry = found.find((e) => urlToPath(e.meta._url) === rel);
  if (!entry) throw abort([`${rel} (${file}): page is not in the nav tree`]);

  const errors = [];
  const page = renderEntry(entry, navTree, registry, errors);
  if (errors.length > 0) throw abort(errors);
  return [page];
}

export function writePages(pages, outDir) {
  let n = 0;
  const tmpDir = '.build-tmp'; // must be OUTSIDE docs/ and on the same drive
  fs.mkdirSync(tmpDir, { recursive: true });

  for (const { dest, html } of pages) {
    process.send?.({ type: 'progress', done: ++n, total: pages.length, name: dest.replace(/\.html$/, '') });
    const file = path.join(outDir, dest);

    // unchanged -> no write, so no event for Live Server
    try {
      if (fs.readFileSync(file, 'utf8') === html) continue;
    } catch {}

    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = path.join(tmpDir, `${n}.tmp`);
    fs.writeFileSync(tmp, html);
    fs.renameSync(tmp, file); // one atomic change inside docs/
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });
}