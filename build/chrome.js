// Page title, home button, tab button, mini nav (top bar path) and footer.
import { createHref, esc } from './href.js';

const DEPTH_COLORS = ['#ffff99', '#ff99ff', '#99ffff', '#ffff99', '#ff99ff', '#99ffff'];
const metaOf = (node) => (Array.isArray(node) ? node[0] : node);

export function addChrome($, { trail, navTree }) {
  const parts = [];
  let node = navTree;
  let max = '';

  trail.forEach((key, i) => {
    node = node[key];
    const meta = metaOf(node);
    const last = i === trail.length - 1;
    const style = `color: ${DEPTH_COLORS[i]};`;

    if (!last) {
      parts.push(`<a class="title-mini" href="${esc(createHref(meta._url))}" style="${style}">${esc(meta._min)}</a>`);
      parts.push('<a class="title-mini-slash">/</a>');
    } else {
      max = meta._max;
      const text = key === 'Overview' ? '' : meta._min;   // same as before: Overview shows nothing here
      parts.push(`<a class="title-mini" style="${style}">${esc(text)}</a>`);
    }
  });

  $('#content').prepend(`<h1 class="title" style="color: ${DEPTH_COLORS[trail.length - 1]};">${esc(max)}</h1>`);

  $('#content').after(`
	<a class="site-icon site-home" href="https://lxon.lebbex.com/"><img alt="Home" src="/ressources/home.png"></a>
	<button class="site-tab"><img alt="Tab" src="/ressources/ham.png"></button>
	<div class="site-mini-nav"><div class="nav-title">${parts.join('')}</div></div>
	<footer class="site-footer">©Lebbex 2026. All rights reserved.</footer>`);
}