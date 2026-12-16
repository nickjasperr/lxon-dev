// Converts the "!! id ! label !" stand-ins in a page's HTML into real <a> links.
import fs from 'node:fs';
import path from 'node:path';

const REGISTRY_FILE = path.join('link-registry.js');
const PATTERN = /!!([^!]*)!([^!]*)!/g;
const SKIP_TAGS = new Set(['script', 'style', 'textarea', 'a']); // text inside these is left alone

const escapeAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// link-registry.js is a browser script that defines `linkReg`, so we run it and grab that variable
export function loadLinkRegistry() {
  if (!fs.existsSync(REGISTRY_FILE)) throw new Error(`Link registry not found: ${REGISTRY_FILE}`);
  const code = fs.readFileSync(REGISTRY_FILE, 'utf8');
  try {
    const win = {};
    const run = new Function('window', `${code}\n;return typeof linkReg !== 'undefined' ? linkReg : window.linkReg;`);
    const registry = run(win);
    if (!registry || typeof registry.get !== 'function') throw new Error('linkReg with a get() method was not found');
    return registry;
  } catch (err) {
    throw new Error(`Failed to load ${REGISTRY_FILE}: ${err.message}`);
  }
}

// registry value "/values/monetary/#declaration" -> href "/values/monetary#declaration"
function makeHref(target) {
  const [pagePath, hash] = target.split('/#');
  return pagePath + (hash ? `#${hash}` : '');
}

// Turns the stand-ins inside one piece of text into links. Failures are pushed into `errors`.
function convertText(text, registry, errors) {
  return text.replace(PATTERN, (full, id, label) => {
    id = id.trim();
    const target = registry.get(id);

    if (Array.isArray(target)) {
      errors.push(`Failed to create link for '!!${id}!' - failed at key: '${target[0]}'`);
      return full;
    }
    if (typeof target !== 'string') {
      errors.push(`Failed to create link for '!!${id}!' - id not found in the registry`);
      return full;
    }
    return `<a href="${escapeAttr(makeHref(target))}">${label.trim()}</a>`;
  });
}

// Walks the HTML as tags + text, and only converts text (not tags, comments, scripts, existing links...)
export function convertLinks(html, registry) {
  const errors = [];
  let skipping = null; // name of the skip tag we're currently inside

  const out = html.split(/(<!--[\s\S]*?-->|<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      if (part.startsWith('<!--')) return part;
      const m = /^<(\/?)([a-zA-Z][\w-]*)/.exec(part);
      if (m) {
        const closing = m[1] === '/';
        const tag = m[2].toLowerCase();
        if (!skipping && !closing && SKIP_TAGS.has(tag)) skipping = tag;
        else if (skipping === tag && closing) skipping = null;
      }
      return part;
    }
    return skipping ? part : convertText(part, registry, errors);
  });

  if (errors.length > 0) throw new Error(`FAILED TO CONVERT !! TO LINKS:\n   ${errors.join('\n   ')}`);
  return out.join('');
}