import { PAGE_CLOUDS } from "./decor-markup";

/** Renders static, aria-hidden decorative markup from `decor-markup.ts`. */
export function Decor({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={className}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: constant decorative markup from decor-markup.ts, never user content.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function PageClouds() {
  return <Decor html={PAGE_CLOUDS} />;
}
