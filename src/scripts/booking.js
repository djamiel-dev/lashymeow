// The booking page: shows the list of treatments, or the Setmore calendar of the one in the address (#wet, #wet-week2, #consult).
const $ = s => document.querySelector(s);
const agenda = $('#agenda'), box = $('.venster'), title = agenda.querySelector('h2');
const start = document.title;

const show = moved => {
  const key = decodeURIComponent(location.hash.slice(1));
  const choice = [...document.querySelectorAll('[data-key]')].find(a => a.dataset.key === key);
  agenda.hidden = !choice;
  for (const e of document.querySelectorAll('.kies')) e.hidden = !!choice;
  // Switching language keeps the choice
  for (const a of document.querySelectorAll('.taal [data-lang]')) a.hash = choice ? key : '';
  $('h1').classList.toggle('stil', !!choice);   // the name of the choice takes its place
  box.querySelector('iframe')?.remove();
  document.title = choice ? `${choice.dataset.name} | lashymeow` : start;
  if (choice) {
    title.textContent = choice.dataset.name;
    agenda.querySelector('.wat').textContent = `${choice.querySelector('.euro').textContent}, ${choice.querySelector('.duur').textContent}`;
    $('#setmore').href = choice.dataset.setmore;
    // A new frame each time: changing the address of an existing one would add a step to the back button
    const frame = document.createElement('iframe');
    frame.title = box.dataset.title;
    frame.allow = 'payment; web-share';
    frame.src = choice.dataset.setmore;
    box.append(frame);
  }
  if (moved) { scrollTo(0, 0); if (choice) title.focus({ preventScroll: true }); }
};

// "Choose something else" clears the address without leaving a bare # behind
document.addEventListener('click', e => {
  if (!e.target.closest('[data-again]')) return;
  e.preventDefault();
  history.pushState(null, '', location.pathname);
  show(true);
});
addEventListener('hashchange', () => show(true));
addEventListener('popstate', () => { if (!location.hash) show(true); });
show(false);
