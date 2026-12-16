// Side nav, pre-rendered in the state it has on page load (empty searchbar).
// docu.js rebuilds it at runtime whenever the user searches.
import { createHref, esc } from './href.js';

function renderLevel(index, path, object, pathToDate, out) {
  const pathKey = (i) => (typeof path[i] === 'string' ? path[i].replaceAll(' ', '_') : undefined);
  const rightPath = () => {
    switch (index) {
      case 2: return path[0] === pathToDate[0];
      case 3: return path[0] === pathToDate[0] && path[1] === pathToDate[1];
      case 4: return path[0] === pathToDate[0] && path[1] === pathToDate[1] && path[2] === pathToDate[2];
      case 5: return path[0] === pathToDate[0] && path[1] === pathToDate[1] && path[2] === pathToDate[2] && path[3] === pathToDate[3];
    }
    return true;
  };

  for (const key of Object.keys(object)) {
    if (key.startsWith('_')) continue;
    const value = object[key];
    const meta = Array.isArray(value) ? value[0] : value;

    const classes = [`nav${index}`];
    if (rightPath()) {
      if (pathKey(index - 1) === key) classes.push('selected');
      if (pathKey(path.length - 1) === key) classes.push('open');
    }
    out.push(`<a class="${classes.join(' ')}" href="${esc(createHref(meta._url))}">${esc(meta._nav)}</a>`);

    if (Array.isArray(value)) {
      // dead end: only the current page shows its sections
      if (pathKey(path.length - 1) !== key) continue;
      for (const [title, id] of value.slice(1)) {
        out.push(`<a class="nav-sub depth${index}" id="sub-nav-${esc(id)}" href="${esc(createHref(meta._url, id))}">${esc(title.replaceAll('_', ' '))}</a>`);
      }
    } else {
      // parent: which dropdown levels are open (same rules as docu.js writeItem)
      if (pathKey(0) !== key && index === 1) continue;
      if (path.length === 1 && pathKey(1) !== key && index === 3) continue;
      if (path.length > 1 && index === 2 && pathKey(1) !== key) continue;
      if (path.length > 2 && pathKey(2) !== key && index === 3) continue;
      renderLevel(index + 1, path, value, [...pathToDate, key], out);
    }
  }
}

export function addNav($, { trail, navTree }) {
  const items = [];
  renderLevel(1, trail, navTree, [], items);

  const hidden = trail[0] === 'Other' || (trail.length === 1 && trail[0] === 'Overview');

  $('.site-footer').after(`
	<div id="nav"${hidden ? ' class="hidden"' : ''}>
		<input id="search" type="text" name="search" placeholder="Search..." autocomplete="off">
		<nav id="nav-scroll" data-lenis-prevent><div id="nav-inner">${items.join('')}</div></nav>
	</div>`);
}