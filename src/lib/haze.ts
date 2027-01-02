// The blurred copy of a set's photo behind the glass rim of the cards and the sheet. Made once during the build, as a picture of a few
// hundred bytes inside the HTML. Do not blur it in the browser: with filter: blur() on these moving cards, WebKit kept using more memory
// (almost 3 GB in half a minute) until iPhones closed the page.
import sharp from 'sharp';
import { photo } from './photos';

const W = 88, H = 79;                          // the shape of a card, a quarter of its size
// The same as saturate(1.5) in CSS
const S = 1.5, R = .213 * (1 - S), G = .715 * (1 - S), B = .072 * (1 - S);

const make = async (id: string) => {
  const { src, eye } = photo(id);
  const scale = Math.max(W / src.width, H / src.height), w = Math.ceil(src.width * scale), h = Math.ceil(src.height * scale);
  const small = await sharp(`src/assets/sets/${id}.jpg`).resize(w, h, { fit: 'fill' })
    .extract({ left: Math.round((w - W) / 2), top: Math.round((h - H) * eye / 100), width: W, height: H }).toBuffer();
  const out = await sharp(small).blur(3.5).recomb([[R + S, G, B], [R, G + S, B], [R, G, B + S]]).webp({ quality: 70 }).toBuffer();
  return `data:image/webp;base64,${out.toString('base64')}`;
};
const made = new Map<string, Promise<string>>();
export const haze = (id: string) => made.get(id) ?? made.set(id, make(id)).get(id)!;
