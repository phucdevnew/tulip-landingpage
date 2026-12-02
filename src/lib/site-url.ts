export function siteUrl() {
  const value = process.env.SITE_URL;
  if (!value) return null;
  const url = new URL(value);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.href !== `${url.origin}/`
  ) {
    throw new Error("SITE_URL must be an HTTP(S) origin.");
  }
  return url;
}
