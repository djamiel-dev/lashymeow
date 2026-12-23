// One photo per set, in src/assets/sets/<id>.jpg. Astro makes the smaller versions during the build.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/sets/*.jpg', { eager: true });

// Height of the eye in the photo in %, used where only a strip of the photo shows
const EYE: Record<string, number> = { one: 60, mega: 60, wet: 50, anime: 54, custom: 60, butterfly: 47, light: 58, volume: 36 };

export const photo = (id: string) => {
  const file = files[`../assets/sets/${id}.jpg`];
  if (!file) throw new Error(`No photo src/assets/sets/${id}.jpg`);
  return { src: file.default, eye: EYE[id] ?? 50 };
};
