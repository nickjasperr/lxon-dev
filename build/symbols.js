// Converts <dfn> into the symbol buttons (what the "dfn to symbol buttons" block did in the browser).
// Buttons with something to copy get data-copy. docu.js adds the "Copied to clipboard." tooltip and wires the click.
import { esc } from './href.js';

const connectors = [' or ', ' with ', ' then ', ' and '];

// def = { copy: "string copied on click ("" = nothing)", text: [[opaque, "string"], ...] }
function buildDef(raw) {
  switch (raw.trim()) {
    case '':
      return { copy: '', text: [[false, 'self-def.']] };
    case 'mon':
      return {
        copy: '¤',
        text: [[true, '¤'], [false, ','], [true, '$'], [false, ','], [true, '€'], [false, ','], [false, 'or others']],
      };
    case 'ws':
      return { copy: ' ', text: [[false, 'any whitespace']] };
  }

  for (const conn of connectors) {
    const idx = raw.indexOf(conn);
    if (idx === -1) continue;

    const items = raw.slice(0, idx).split(', ');
    const last = raw.slice(idx + conn.length);

    const text = [];
    items.forEach((item, i) => {
      if (i > 0) text.push([false, ',']);
      text.push([true, item]);
    });
    text.push([false, conn.trim()]);
    text.push([true, last]);
    return { copy: items[0], text };
  }

  return { copy: raw, text: [[true, raw]] };
}

function buildButton(raw) {
  const def = buildDef(raw);
  const divs = [];

  for (const [opaque, str] of def.text) {
    // a dim "," goes inside the previous div so it sits flush against it
    if (!opaque && str === ',' && divs.length > 0) {
      divs[divs.length - 1].html += '<span class="symbol-text">,</span>';
      continue;
    }
    divs.push({ cls: opaque ? 'symbol' : 'symbol-text', html: esc(str) });
  }

  const inner = divs.map((d) => `<div class="${d.cls}">${d.html}</div>`).join('');
  const copyAttr = def.copy === '' ? '' : ` data-copy="${esc(def.copy)}"`;
  return `<button class="symbol"${copyAttr}>${inner}</button>`;
}

export function convertSymbols($) {
  $('dfn').each((_, el) => {
    $(el).replaceWith(buildButton($(el).text()));
  });
}