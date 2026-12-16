// Wraps headings and sections in divs (what wrapH1Sections did in the browser).
//   target headings (listed in the nav tree) -> <div class="h-wrapper" id="x"><h1 id="h-x" data-observe>
//                                               + a <div id="div-x" data-observe> around the content up to the next target
//   other headings                           -> a bare <div class="h-wrapper">
// Heading text is wrapped in <span class="h-text">. docu.js adds the "#" copy-link buttons and observes [data-observe].
import { esc } from './href.js';

function wrapHeadingText($, heading) {
  const h = $(heading);
  if (!h.attr('id')) return;   // headings without an id get no copy-link button, so no span either
  h.html(`<span class="h-text">${h.html()}</span>`);
}

export function wrapSections($, sectionIds) {
  const targets = new Set(sectionIds);
  const headings = $('#content').children().toArray().filter((el) => /^h[1-3]$/i.test(el.name));
  const h1s = headings.filter((el) => targets.has(el.attribs.id));

  // headings that aren't sections still get a bare wrapper
  headings
    .filter((el) => !targets.has(el.attribs.id))
    .forEach((el) => {
      $(el).wrap('<div class="h-wrapper"></div>');
      wrapHeadingText($, el);
    });

  h1s.forEach((h, i) => {
    const next = h1s[i + 1];
    const id = h.attribs.id;

    if (next) {
      const toMove = [];
      for (let n = h.next; n && n !== next; n = n.next) toMove.push(n);
      const wrapper = $(`<div id="div-${esc(id)}" data-observe></div>`);
      $(next).before(wrapper);
      wrapper.append(toMove);
    }

    $(h).wrap('<div class="h-wrapper"></div>');
    $(h).parent().attr('id', id);
    $(h).attr({ id: `h-${id}`, 'data-observe': '' });
    wrapHeadingText($, h);
  });
}