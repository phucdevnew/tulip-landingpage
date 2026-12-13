"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { HeaderSearch } from "./header-search";
import { Close, Menu } from "./icons";

const LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/products", label: "Sản phẩm" },
  { href: "/about", label: "Câu chuyện của chúng tôi" },
] as const;

type Href = (typeof LINKS)[number]["href"];
type Box = { x: number; w: number };

function isCurrent(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

function measure(
  links: Map<Href, HTMLAnchorElement>,
  href: Href | undefined,
): Box | null {
  const link = href && links.get(href);
  return link ? { x: link.offsetLeft, w: link.offsetWidth } : null;
}

function pillStyle(box: Box | null): CSSProperties | undefined {
  return box
    ? ({ "--x": `${box.x}px`, "--w": `${box.w}px` } as CSSProperties)
    : undefined;
}

/**
 * Desktop tabs with a white pill that slides to the chosen tab (and a fainter
 * one that follows the pointer). Until it has measured the tabs, the current
 * tab keeps its own white background, so the server render looks the same.
 */
function DesktopNav({ pathname }: { pathname: string }) {
  const navRef = useRef<HTMLElement>(null);
  const links = useRef(new Map<Href, HTMLAnchorElement>());
  // Set on click so the pill moves before the new page has loaded, and
  // dropped as soon as the path changes by any means (the click landing, or
  // Back/Forward), so the pill always ends on the page actually shown.
  const [pending, setPending] = useState<Href | null>(null);
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setPending(null);
  }
  const [active, setActive] = useState<Box | null>(null);
  const [hover, setHover] = useState<Box | null>(null);
  // Slide only after the pill has been drawn in place once, so it does not
  // glide in from the left edge on page load.
  const [animate, setAnimate] = useState(false);
  const measured = active !== null;
  useEffect(() => {
    if (!measured || animate) return;
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, [measured, animate]);

  const target =
    pending ?? LINKS.find((link) => isCurrent(pathname, link.href))?.href;

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const update = () => setActive(measure(links.current, target));
    update();
    // Tab widths change when the web fonts load or the window resizes.
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [target]);

  return (
    <nav
      ref={navRef}
      aria-label="Điều hướng chính"
      className="tl-nav"
      data-ready={measured ? "" : undefined}
      data-animate={animate ? "" : undefined}
      onPointerLeave={() => setHover(null)}
    >
      {/* Clips the pills to the bar's rounded shape while they settle. */}
      <span aria-hidden="true" className="tl-nav-track">
        <span
          className="tl-nav-pill tl-nav-hover"
          data-on={hover ? "" : undefined}
          style={pillStyle(hover ?? active)}
        />
        <span className="tl-nav-pill tl-nav-active" style={pillStyle(active)} />
      </span>
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          ref={(node) => {
            if (node) links.current.set(href, node);
            else links.current.delete(href);
          }}
          href={href}
          className="tl-navlink"
          aria-current={isCurrent(pathname, href) ? "page" : undefined}
          data-target={target === href ? "" : undefined}
          onPointerEnter={() => setHover(measure(links.current, href))}
          onClick={(event) => {
            // Only a plain click navigates this tab; Cmd/Ctrl/Shift/middle
            // clicks open elsewhere and must not move the pill.
            const plain =
              event.button === 0 &&
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey;
            if (plain && !isCurrent(pathname, href)) setPending(href);
          }}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function SiteNav() {
  const pathname = usePathname();
  return (
    <>
      <DesktopNav pathname={pathname} />
      <div className="tl-header-actions">
        {/* Remount on navigation so the menu closes after a link is chosen. */}
        <details key={pathname} className="tl-menu">
          <summary className="tl-round" aria-label="Mở menu">
            <Menu className="tl-menu-open" />
            <Close className="tl-menu-close" />
          </summary>
          <nav aria-label="Menu" className="tl-menu-panel">
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent(pathname, href) ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        </details>
        <HeaderSearch />
      </div>
    </>
  );
}
