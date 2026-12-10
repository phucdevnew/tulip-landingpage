"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

const HEX = /^#[0-9a-f]{6}$/i;
/** What the colour picker shows while the card keeps its default colour. */
const PICKER_START = "#fde3ec";

/** Card background: a colour picker synced with a hex field; empty = default. */
export function CardColorField({ initial }: { initial: string | null }) {
  const [value, setValue] = useState(initial ?? "");
  const valid = HEX.test(value);
  return (
    <div className="w-full space-y-1">
      <label htmlFor="card-color">Màu nền card</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          aria-label="Chọn màu nền card"
          className="h-9 w-12 cursor-pointer rounded-md border border-input bg-transparent p-1"
          value={valid ? value.toLowerCase() : PICKER_START}
          onChange={(event) => setValue(event.target.value)}
        />
        <Input
          id="card-color"
          name="card_color"
          className="max-w-36 font-mono"
          maxLength={7}
          pattern="#[0-9a-fA-F]{6}"
          placeholder="Mặc định"
          aria-describedby="card-color-help"
          value={value}
          onChange={(event) => setValue(event.target.value.trim())}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!value}
          onClick={() => setValue("")}
        >
          Dùng mặc định
        </Button>
      </div>
      <small id="card-color-help" className="block">
        Màu ô nền phía sau ảnh trên card sản phẩm. Để trống để dùng màu theo
        thiết kế.
      </small>
    </div>
  );
}

type SavedPhoto = { path: string; url: string; alt: string };

/**
 * Saved and newly chosen photos with a "main image" choice. Posts
 * `images` (new files), `remove_photo` (saved paths to drop) and
 * `main_image` (a saved path, or `new:<index>` into `images`).
 */
export function PhotoPicker({
  saved,
  main,
  max,
}: {
  saved: SavedPhoto[];
  main: string | null;
  max: number;
}) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState(main ?? "");

  useEffect(
    () => () => {
      for (const url of previews) URL.revokeObjectURL(url);
    },
    [previews],
  );

  const options = [
    ...saved.filter(({ path }) => !removed.has(path)).map(({ path }) => path),
    ...previews.map((_, index) => `new:${index}`),
  ];
  // Fall back to the first remaining photo if the chosen one is removed.
  const current = options.includes(selected) ? selected : (options[0] ?? "");
  const total = options.length;

  const toggleRemoved = (path: string, remove: boolean) =>
    setRemoved((previous) => {
      const next = new Set(previous);
      if (remove) next.add(path);
      else next.delete(path);
      return next;
    });

  const tile = (
    key: string,
    image: ReactNode,
    value: string,
    extra?: ReactNode,
  ) => (
    <li key={key} className="space-y-2">
      <div
        className={`product-photo rounded-lg ring-offset-2 ${
          current === value ? "ring-2 ring-primary" : ""
        }`}
      >
        {image}
        {current === value && (
          <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
            Ảnh chính
          </span>
        )}
      </div>
      <label className="checkbox font-normal">
        <input
          type="radio"
          name="main_image"
          value={value}
          checked={current === value}
          disabled={!options.includes(value)}
          onChange={() => setSelected(value)}
        />
        Đặt làm ảnh chính
      </label>
      {extra}
    </li>
  );

  return (
    <div className="w-full space-y-3">
      <label htmlFor="images">
        Ảnh sản phẩm
        <Input
          id="images"
          type="file"
          name="images"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          aria-describedby="images-help"
          onChange={(event) =>
            setPreviews(
              Array.from(event.target.files ?? [], (file) =>
                URL.createObjectURL(file),
              ),
            )
          }
        />
        <small id="images-help">
          Chọn nhiều ảnh cùng lúc (JPG, PNG, WebP hoặc AVIF), tối đa {max} ảnh
          cho mỗi sản phẩm. Tổng dung lượng ảnh mới tối đa 4 MB mỗi lần lưu. Ảnh
          chính hiển thị trên card và đứng đầu album.
        </small>
      </label>
      {total > max && (
        <p role="alert" className="text-sm text-destructive">
          Đang có {total} ảnh, vượt giới hạn {max}. Gỡ bớt ảnh trước khi lưu.
        </p>
      )}
      {(saved.length > 0 || previews.length > 0) && (
        <ul
          aria-label="Ảnh sản phẩm"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          {saved.map((photo, index) =>
            tile(
              photo.path,
              <Image
                src={photo.url}
                alt={photo.alt}
                fill
                sizes="180px"
                className={removed.has(photo.path) ? "opacity-40" : undefined}
              />,
              photo.path,
              <label
                className="checkbox font-normal"
                htmlFor={`remove-photo-${index}`}
              >
                <Checkbox
                  id={`remove-photo-${index}`}
                  name="remove_photo"
                  value={photo.path}
                  checked={removed.has(photo.path)}
                  onCheckedChange={(checked) =>
                    toggleRemoved(photo.path, checked === true)
                  }
                />
                Gỡ ảnh này
              </label>,
            ),
          )}
          {previews.map((url, index) =>
            tile(
              url,
              // biome-ignore lint/performance/noImgElement: local blob preview of a file that is not uploaded yet.
              <img
                src={url}
                alt={`Ảnh mới ${index + 1}`}
                className="absolute inset-0 size-full object-cover"
              />,
              `new:${index}`,
              <span className="text-xs text-muted-foreground">
                Ảnh mới, chưa lưu
              </span>,
            ),
          )}
        </ul>
      )}
    </div>
  );
}
