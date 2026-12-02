"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Image from "next/image";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Photo = { path: string; url: string; alt: string };

export function ProductGallery({ photos }: { photos: [Photo, ...Photo[]] }) {
  const [{ index, direction }, setSlide] = useState({
    index: 0,
    direction: "",
  });
  const strip = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index] ?? photos[0];
  const multiple = photos.length > 1;

  useEffect(() => {
    const track = strip.current;
    const active = track?.children.item(index);
    if (!(active instanceof HTMLElement) || !track) return;
    const left = active.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < track.scrollLeft + 4) track.scrollTo({ left: left - 4 });
    else if (right > track.scrollLeft + track.clientWidth - 4) {
      track.scrollTo({ left: right - track.clientWidth + 4 });
    }
  }, [index]);

  function shift(delta: -1 | 1) {
    const next = (index + delta + photos.length) % photos.length;
    setSlide({ index: next, direction: delta === 1 ? "next" : "previous" });
    return next;
  }

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = shift(event.key === "ArrowLeft" ? -1 : 1);
    const track = strip.current;
    if (track && event.currentTarget.parentElement === track) {
      const thumbnail = track.children.item(next);
      if (thumbnail instanceof HTMLButtonElement)
        thumbnail.focus({ preventScroll: true });
    }
  }

  return (
    <section aria-label="Ảnh sản phẩm" className="min-w-0 self-start">
      <div className="relative">
        <div
          className="gallery-stage relative aspect-square overflow-hidden rounded-xl bg-muted"
          onPointerDown={(event) => {
            if (event.pointerType === "touch" && event.isPrimary) {
              touch.current = { x: event.clientX, y: event.clientY };
            }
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
          <Image
            key={photo.path}
            src={photo.url}
            alt={photo.alt}
            fill
            draggable={false}
            sizes="(max-width: 720px) calc(100vw - 2rem), (max-width: 1184px) 48vw, 552px"
            loading="eager"
            fetchPriority={direction ? "auto" : "high"}
            className="object-contain"
            data-slide={direction || undefined}
          />
        </div>
        {multiple && (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Ảnh trước"
              className="absolute top-1/2 left-3 size-11 -translate-y-1/2 rounded-full border-transparent bg-card/95 shadow-sm"
              onClick={() => shift(-1)}
              onKeyDown={handleKeys}
            >
              <ChevronLeftIcon aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Ảnh tiếp theo"
              className="absolute top-1/2 right-3 size-11 -translate-y-1/2 rounded-full border-transparent bg-card/95 shadow-sm"
              onClick={() => shift(1)}
              onKeyDown={handleKeys}
            >
              <ChevronRightIcon aria-hidden="true" />
            </Button>
            <span
              role="status"
              aria-label={`Ảnh ${index + 1} trên ${photos.length}`}
              className="absolute right-3 bottom-3 rounded-full bg-foreground/85 px-3 py-1 text-sm tabular-nums text-background"
            >
              {index + 1} / {photos.length}
            </span>
          </>
        )}
      </div>
      {multiple && (
        <section
          aria-label="Chọn ảnh sản phẩm"
          ref={strip}
          className="relative mt-2 flex gap-2 overflow-x-auto p-1 motion-safe:scroll-smooth"
        >
          {photos.map((thumbnail, position) => (
            <Button
              key={thumbnail.path}
              type="button"
              variant="outline"
              size="icon"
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
              className="relative size-16 overflow-hidden rounded-lg p-0 aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary"
            >
              <Image
                src={thumbnail.url}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            </Button>
          ))}
        </section>
      )}
    </section>
  );
}
