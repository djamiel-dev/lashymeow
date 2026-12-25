// Booking button: points at the set whose details you opened (data-name, data-price and data-book on that element).
export const pick = set => {
  const b = document.getElementById('boek'), name = b.querySelector('.set');
  b.href = set.dataset.book;
  b.querySelector('.alle').hidden = true;
  b.querySelector('.van').hidden = name.hidden = false;
  name.textContent = `${set.dataset.name}, ${set.dataset.price}`;
};
