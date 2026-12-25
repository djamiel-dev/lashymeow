// Rows that open: a link such as /nl/info/#aftercare opens that row; an opened set also changes the booking button.
import { pick } from './pick.js';

const fromHash = () => {
  const row = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (row?.matches('details')) { row.open = true; row.scrollIntoView(); }
};
for (const row of document.querySelectorAll('details[data-book]')) row.addEventListener('toggle', () => { if (row.open) pick(row); });
addEventListener('hashchange', fromHash);
fromHash();
