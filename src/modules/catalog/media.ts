export function videoEmbed(input: string) {
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" || url.username || url.password || url.port)
      return null;
    const parts = url.pathname.split("/").filter(Boolean);
    let id: string | null | undefined;
    switch (url.hostname) {
      case "youtu.be":
        id = parts.length === 1 ? parts[0] : null;
        break;
      case "www.youtube.com":
      case "youtube.com":
      case "m.youtube.com":
      case "www.youtube-nocookie.com":
        id =
          url.pathname === "/watch"
            ? url.searchParams.get("v")
            : parts.length === 2 && ["embed", "shorts"].includes(parts[0])
              ? parts[1]
              : null;
        break;
      case "vimeo.com":
      case "www.vimeo.com":
      case "player.vimeo.com": {
        const vimeoId =
          url.hostname === "player.vimeo.com"
            ? /^\/video\/(\d{1,15})\/?$/.exec(url.pathname)?.[1]
            : /^\/(\d{1,15})\/?$/.exec(url.pathname)?.[1];
        return vimeoId ? `https://player.vimeo.com/video/${vimeoId}` : null;
      }
      default:
        return null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : null;
  } catch {
    return null;
  }
}

export const IMAGE_BUCKET = "product-images";
export const MAX_GALLERY_IMAGES = 8;
/** The main image plus the rest of the album. */
export const MAX_PRODUCT_PHOTOS = MAX_GALLERY_IMAGES + 1;
export const MAX_IMAGE_UPLOAD_BYTES = 4 * 1024 * 1024;
/** Slots in the homepage featured grid (four columns on desktop). */
export const HOME_SLOTS = 4;
