// build.js  (run with: node build.js)
import fs from 'node:fs';
import path from 'node:path';
import { preparePages, preparePage, writePages } from './build/pages.js';
import { NAV_DIR } from './build/config.js';

const OUT = 'docs';
const COPY = 'copy';

// node build.js                  -> rebuild everything
// node build.js pages/x/y.html   -> rebuild only that one page (docs/ is otherwise left alone)
const single = process.argv[2];

if (single) {
  const pages = await preparePage(single);
  writePages(pages, OUT);
  console.log(`Built 1 page into ${OUT}/`);
} else {
  if (!fs.existsSync(COPY)) throw new Error(`${COPY}/ not found`);

  // 1. read, validate and transform every page (throws before touching docs/ if anything is wrong)
  const pages = await preparePages();

  // progress 0/total = the copy/ folder is being copied (only does anything when run by autobuild.js)
  process.send?.({ type: 'progress', done: 0, total: pages.length, name: `${COPY}/` });

  // 2. empty docs/
  fs.mkdirSync(OUT, { recursive: true });
  for (const entry of fs.readdirSync(OUT)) {
    fs.rmSync(path.join(OUT, entry), { recursive: true, force: true });
  }

  // 3. copy copy/ into docs/
  for (const entry of fs.readdirSync(COPY)) {
    fs.cpSync(path.join(COPY, entry), path.join(OUT, entry), { recursive: true });
  }

  // 4. copy the nav tree files so the browser can load them (docu.js needs them for search)
  fs.cpSync(NAV_DIR, path.join(OUT, 'ressources', 'nav-tree'), { recursive: true });

  // 5. write the pages
  writePages(pages, OUT);

  console.log(`Built ${pages.length} pages into ${OUT}/`);
}