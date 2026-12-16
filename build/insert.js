// Takes a source page's HTML and adds the shared head, canvas, content wrapper and scripts.
import { NAV_FILES } from './config.js';

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function makeTitle({ name, depth, tab }) {
  if (name === 'Overview') return 'LXON Documentation';
  if (typeof tab !== 'string') throw new Error('_tab must be a string to build the page title');
  return depth > 1 ? `${tab} | LXON` : `${tab} | LXON Documentation`;
}

function makeHead(title) {
  return `<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>${escapeHtml(title)}</title>
	<link rel="icon" href="/ressources/lxon.png" type="image/png">
	<link rel="stylesheet" href="https://unpkg.com/lenis@1.3.23/dist/lenis.css">
	<link rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100;200;300;400&display=swap">
	<link rel="stylesheet" href="/ressources/styles.css">
	<link rel="stylesheet" href="/ressources/style-doc.css">
</head>`;
}

const CANVAS = '<canvas id="noise-canvas"></canvas>';

// trail = the nav tree keys it took to get to the page, e.g. ["Values", "Text", "String"]
const makeScripts = (trail) => [
  '<script src="https://unpkg.com/lenis@1.3.23/dist/lenis.min.js"></script>',
  '<script src="/ressources/fog.js"></script>',
  ...NAV_FILES.map((n) => `<script src="/ressources/nav-tree/${n}.js"></script>`),
  '<script src="/ressources/docu.js"></script>',
  `<script>docu.init(${JSON.stringify(trail)});</script>`,
];

// info = { name, depth, trail, tab }
export function insertPage(html, info) {
  const bodyOpen = /<body[^>]*>/i;
  const bodyClose = /<\/body>/i;
  if (!bodyOpen.test(html)) throw new Error('page has no <body>');
  if (!bodyClose.test(html)) throw new Error('page has no </body>');

  const head = makeHead(makeTitle(info));

  // 1. head: replace the existing one, or add it right before <body>
  if (/<head[\s>]/i.test(html)) {
    html = html.replace(/<head[\s\S]*?<\/head>/i, () => head);
  } else {
    html = html.replace(bodyOpen, (m) => `${head}\n${m}`);
  }

  // 2. canvas at the top of the body, everything else wrapped in the content div
  html = html.replace(bodyOpen, (m) => `${m}\n\t${CANVAS}\n\t<div class="content" id="content">`);

  // 3. close the wrapper, then add the scripts at the end of the body
  const scripts = makeScripts(info.trail).map((s) => `\t${s}\n`).join('');
  html = html.replace(bodyClose, () => `\t</div>\n${scripts}</body>`);

  return html;
}