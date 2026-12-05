"use client";

import Image from "next/image";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "@/modules/site/icons";

type Photo = { path: string; url: string; alt: string };

const isVector = (url: string) => url.endsWith(".svg");

export function ProductGallery({
  photos,
  badge,
}: {
  photos: [Photo, ...Photo[]];
  badge?: ReactNode;
}) {
  const [{ index, direction }, setSlide] = useState({
    index: 0,
    direction: "",
  });
  const thumbs = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index] ?? photos[0];
  const multiple = photos.length > 1;

  function shift(delta: -1 | 1) {
    const next = (index + delta + photos.length) % photos.length;
    setSlide({ index: next, direction: delta === 1 ? "next" : "previous" });
    return next;
  }

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = shift(event.key === "ArrowLeft" ? -1 : 1);
    const grid = thumbs.current;
    if (grid && event.currentTarget.parentElement === grid) {
      const thumbnail = grid.children.item(next);
      if (thumbnail instanceof HTMLButtonElement)
        thumbnail.focus({ preventScroll: true });
    }
  }

  return (
    <section aria-label="Ảnh sản phẩm" className="tl-gallery">
      <div
        className="tl-stage"
        onPointerDown={(event) => {
          if (event.pointerType === "touch" && event.isPrimary)
            touch.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerCancel={() => {
          touch.current = null;
        }}
        onPointerUp={(event) => {
          if (
            !touch.current ||
            event.pointerType !== "touch" ||
            !event.isPrimary
          )
            return;
          const x = event.clientX - touch.current.x;
          const y = event.clientY - touch.current.y;
          touch.current = null;
          if (multiple && Math.abs(x) >= 40 && Math.abs(x) > Math.abs(y))
            shift(x < 0 ? 1 : -1);
        }}
      >
        {badge}
        <span
          className={
            isVector(photo.url) ? "tl-stage-art" : "tl-stage-art tl-art-photo"
          }
        >
          <Image
            key={photo.path}
            src={photo.url}
            alt={photo.alt}
            fill
            draggable={false}
            sizes="(max-width: 1100px) 82vw, 470px"
            loading="eager"
            fetchPriority={direction ? "auto" : "high"}
            data-slide={direction || undefined}
          />
        </span>
        {multiple && (
          <>
            <button
              type="button"
              aria-label="Ảnh trước"
              className="tl-stage-nav tl-stage-prev"
              onClick={() => shift(-1)}
              onKeyDown={handleKeys}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              aria-label="Ảnh tiếp theo"
              className="tl-stage-nav tl-stage-next"
              onClick={() => shift(1)}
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
              onClick={() => {
                if (position !== index)
                  setSlide({
                    index: position,
                    direction: position > index ? "next" : "previous",
                  });
              }}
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
