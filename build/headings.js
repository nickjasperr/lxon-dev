// Demotes every heading in the content by one level (h1 -> h2, h2 -> h3, ...),
// so the page title added by chrome.js can be the only <h1>.
// Source pages keep their original heading levels.
const DEMOTE = { h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h6' };

export function demoteHeadings($) {
  $('#content').find('h1, h2, h3, h4, h5').each((_, el) => {
    el.name = DEMOTE[el.name];
  });
}