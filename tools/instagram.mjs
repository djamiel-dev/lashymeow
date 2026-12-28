// Fetches Emily's newest Instagram posts with the hashtag, for the slider "Recente resultaten" on the home page.
// Writes src/data/results.json and src/assets/results/. The site itself never contacts Instagram.
//
// Run: npm run instagram, with INSTAGRAM_TOKEN set (or in .env): the access token of the Facebook page that her Instagram
// is linked to. How to get one: docs/tech.md. If anything goes wrong, the photos already there stay as they are.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';

const HASHTAG = 'bookwithsetmore';
const MAX = 10;                                  // photos in the slider
const API = process.env.INSTAGRAM_API ?? 'https://graph.facebook.com/v27.0';   // only different in tests
const DATA = 'src/data/results.json', PHOTOS = 'src/assets/results';

const token = process.env.INSTAGRAM_TOKEN;

const get = async (path, params = {}) => {
  const res = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30_000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(`Instagram says: ${body.error?.message ?? res.status}`);
  return body;
};

// The whole hashtag only: #bookwithsetmorenow does not count
const tagged = post => new RegExp(`#${HASHTAG}(?![\\p{L}\\p{N}_])`, 'iu').test(post.caption ?? '');

// The first line of the caption, without hashtags: "Anime lashes"
const nameOf = post => {
  const line = (post.caption ?? '').split('\n').map(l => l.replace(/#[\p{L}\p{N}_]+/gu, '').trim()).find(Boolean) ?? 'lashymeow';
  return line.length > 40 ? `${line.slice(0, 39).trimEnd()}…` : line;
};

// A video has a still; an album shows its first picture
const pictureOf = post => {
  const first = post.media_type === 'CAROUSEL_ALBUM' ? post.children?.data?.[0] ?? post : post;
  return first.media_type === 'VIDEO' ? first.thumbnail_url : first.media_url;
};

const posts = async () => {
  const { instagram_business_account: account } = await get('me', { fields: 'instagram_business_account' });
  if (!account) throw new Error('No Instagram account is linked to this Facebook page');
  const found = [];
  let after;
  do {
    const page = await get(`${account.id}/media`, {
      fields: 'caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}',
      limit: 50, ...(after && { after }),
    });
    found.push(...page.data.filter(p => tagged(p) && pictureOf(p)));
    after = page.paging?.next && page.paging.cursors?.after;
  } while (after && found.length < MAX);
  // A pinned post can come first, so sort by date
  return found.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)).slice(0, MAX);
};

const download = async post => {
  const code = post.permalink.match(/^https:\/\/www\.instagram\.com\/(?:[\w.]+\/)?(?:p|reel|tv)\/([\w-]+)/)?.[1];
  if (!code) throw new Error(`Unexpected address: ${post.permalink}`);
  const res = await fetch(pictureOf(post), { signal: AbortSignal.timeout(30_000) });
  const bytes = Buffer.from(await res.arrayBuffer());
  if (!res.ok || bytes.readUInt16BE(0) !== 0xffd8) throw new Error(`No JPEG for ${post.permalink}`);
  return { entry: { photo: `${code}.jpg`, name: nameOf(post), url: post.permalink }, bytes };
};

if (!token) {
  console.error('INSTAGRAM_TOKEN is not set. The slider keeps the photos it has.');
  process.exit(1);
}
try {
  // Fetch everything before writing anything
  const list = await Promise.all((await posts()).map(download));
  if (!list.length) throw new Error(`No posts with #${HASHTAG}`);
  await mkdir(PHOTOS, { recursive: true });
  for (const { entry, bytes } of list) await writeFile(`${PHOTOS}/${entry.photo}`, bytes);
  await writeFile(DATA, `[\n${list.map(({ entry }) => `  ${JSON.stringify(entry)}`).join(',\n')}\n]\n`);
  // Gone from Instagram, or the hashtag was removed: gone from the site
  const keep = new Set(list.map(l => l.entry.photo));
  for (const file of await readdir(PHOTOS)) if (!keep.has(file)) await rm(`${PHOTOS}/${file}`);
  console.log(`${list.length} posts with #${HASHTAG}: ${list.map(l => l.entry.name).join(', ')}`);
} catch (e) {
  console.error(`${e.message}. The slider keeps the photos it has.`);
  process.exitCode = 1;
}
