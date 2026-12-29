/**
 * The one desk. Its memory stays in the European Union, because it holds customer details for a while.
 * Another name or place would be another, empty desk, so never change this while there are bookings.
 */
export const theDesk = (env: Cloudflare.Env) => {
  let place = env.DESK;
  try { place = env.DESK.jurisdiction('eu'); place.idFromName('desk'); }
  catch (e) {
    // Only on our own computer. Online this must fail rather than quietly store everything elsewhere.
    if (!String(e).includes('not implemented in workerd')) throw e;
    place = env.DESK;
  }
  return place.getByName('desk');
};
