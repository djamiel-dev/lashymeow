// Closes something as softly as it opened: plays its leaving animation (class "uit"), then calls done.
// With "reduce motion" there is no animation, so done follows at once. Opening again in the meantime cancels it: remove "uit".
export const leave = async (el, done) => {
  if (el.classList.contains('uit')) return;
  el.classList.add('uit');
  await Promise.allSettled(el.getAnimations({ subtree: true }).filter(a => a.effect.target === el).map(a => a.finished));
  if (!el.classList.contains('uit')) return;
  el.classList.remove('uit');
  done();
};
