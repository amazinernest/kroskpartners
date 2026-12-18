/** Covers and photos are either static paths (/images/…) or uploaded media ids (media:<uuid>). */
export const mediaUrl = (ref: string) => (ref.startsWith('media:') ? `/api/media/${ref.slice(6)}` : ref);
