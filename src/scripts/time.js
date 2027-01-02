// A duration from tokens.css in milliseconds. Never read one with parseFloat alone: the build shortens 560ms to .56s.
// dock.js is inline in the page and cannot import, so it has the same line itself.
export const ms = value => parseFloat(value) * (/\dms\s*$/.test(value) ? 1 : 1000);
