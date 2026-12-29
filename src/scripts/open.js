// Rows that open: a link such as /nl/info/#aftercare opens that row.

const fromHash = () => {
  const row = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (row?.matches('details')) { row.open = true; row.scrollIntoView(); }
};
addEventListener('hashchange', fromHash);
fromHash();
