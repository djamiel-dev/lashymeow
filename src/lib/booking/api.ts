// The booking screen's connection to our own server (server/worker.ts), on the same address as the site.
// Everything goes in the body, so a booking number never ends up in a log of addresses.
import type { BookingServer } from './contract';

export const ask = async <T>(what: string, body: object, headers: Record<string, string> = {}): Promise<T> => {
  const response = await fetch(`/api/${what}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45_000),   // longer than the server itself waits for the calendar and the payment
  });
  if (!response.ok) throw new Error(`The booking server answered ${response.status}`);
  return response.json();
};

export const api = (headers?: () => Record<string, string>): BookingServer => ({
  times: (key, mine) => ask('times', { key, mine }, headers?.()),
  hold: (request, mine) => ask('hold', { request, mine }, headers?.()),
  find: id => ask('find', { id }, headers?.()),
});
