"use client";

import Image from "next/image";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight } from "@/modules/site/icons";

type Photo = { path: string; url: string; alt: string };

const isVector = (url: string) => url.endsWith(".svg");

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

/**
 * Photo carousel: the stage is a horizontal scroll-snap track (native swipe,
 * arrows and keys scroll it), and the thumbnails are a single scrollable row
 * that keeps the current photo in view.
 */
export function ProductGallery({
  photos,
  badge,
}: {
  photos: [Photo, ...Photo[]];
  badge?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const multiple = photos.length > 1;

  function goTo(target: number) {
    const stage = track.current;
    if (!stage) return target;
    const next = (target + photos.length) % photos.length;
    stage.scrollTo({
      left: next * stage.clientWidth,
      behavior: scrollBehavior(),
    });
    return next;
  }

  // Keep the active thumbnail visible inside its row (without moving the page).
  useEffect(() => {
    const row = thumbs.current;
    const thumb = row?.children.item(index);
    if (!row || !(thumb instanceof HTMLElement)) return;
    const rowBox = row.getBoundingClientRect();
    const box = thumb.getBoundingClientRect();
    row.scrollTo({
      left:
        row.scrollLeft +
        (box.left - rowBox.left) -
        (rowBox.width - box.width) / 2,
      behavior: scrollBehavior(),
    });
  }, [index]);

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = goTo(index + (event.key === "ArrowLeft" ? -1 : 1));
    const row = thumbs.current;
    if (row && event.currentTarget.parentElement === row) {
      const thumbnail = row.children.item(next);
      if (thumbnail instanceof HTMLButtonElement)
        thumbnail.focus({ preventScroll: true });
    }
  }

  return (
    <section
      aria-label="Ảnh sản phẩm"
      aria-roledescription="carousel"
      className="tl-gallery"
    >
      <div className="tl-stage">
        {badge}
        <div
          ref={track}
          className="tl-stage-track"
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget;
            const current = Math.round(scrollLeft / clientWidth);
            if (current !== index && current >= 0 && current < photos.length)
              setIndex(current);
          }}
        >
          {photos.map((photo, position) => (
            <div
              key={photo.path}
              className="tl-slide"
              aria-hidden={position !== index}
            >
              <span
                className={
                  isVector(photo.url)
                    ? "tl-stage-art"
                    : "tl-stage-art tl-art-photo"
                }
              >
                <Image
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  draggable={false}
                  sizes="(max-width: 1100px) 82vw, 470px"
                  loading={position === 0 ? "eager" : "lazy"}
                  fetchPriority={position === 0 ? "high" : "auto"}
                />
              </span>
            </div>
          ))}
        </div>
        {multiple && (
          <>
            <button
              type="button"
              aria-label="Ảnh trước"
              className="tl-stage-nav tl-stage-prev"
              onClick={() => goTo(index - 1)}
              onKeyDown={handleKeys}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              aria-label="Ảnh tiếp theo"
              className="tl-stage-nav tl-stage-next"
              onClick={() => goTo(index + 1)}
              onKeyDown={handleKeys}
            >
              <ChevronRight />
            </button>
            <span role="status" className="tl-stage-count">
              <span className="sr-only">Ảnh </span>
              {index + 1} / {photos.length}
            </span>
          </>
        )}
      </div>
      {multiple && (
        <div ref={thumbs} className="tl-thumbs">
          {photos.map((thumbnail, position) => (
            <button
              key={thumbnail.path}
              type="button"
              aria-label={`Xem ảnh ${position + 1}`}
              aria-pressed={position === index}
              onClick={() => goTo(position)}
              onKeyDown={handleKeys}
            >
              <span
                className={
                  isVector(thumbnail.url) ? "tl-art" : "tl-art tl-art-photo"
                }
              >
                <Image src={thumbnail.url} alt="" fill sizes="110px" />
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
