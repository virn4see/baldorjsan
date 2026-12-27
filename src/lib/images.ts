/**
 * A photo is stored as a name. "laureate-2019" is a file in public/img; anything with a slash is an uploaded
 * photo's address. Both come in two sizes, the small one ending in "-sm".
 */
export const imgSrc = (name: string) => (name.includes("/") ? name : `/img/${name}.webp`);
export const imgSmall = (name: string) => imgSrc(name).replace(/(\.\w+)$/, "-sm$1");

/** What the admin may save as a photo: a bundled name, a local upload or a file in Vercel Blob. */
export const isPhotoName = (s: string) =>
  /^[a-z0-9-]{1,80}$/.test(s) ||
  /^\/uploads\/[a-z0-9-]{1,80}\.(webp|jpg)$/.test(s) ||
  /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/photos\/[a-z0-9-]{1,80}\.(webp|jpg)$/i.test(s);
