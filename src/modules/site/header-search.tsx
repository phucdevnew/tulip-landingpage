"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  isSearchItem,
  matches,
  matchesPrimary,
  SEARCH_INDEX_VERSION,
  type SearchItem,
  searchTerms,
} from "@/modules/catalog/search";
import { Search } from "./icons";

const MAX_SUGGESTIONS = 5;

// Fetched once per page load, the first time the search opens. The version
// is part of the URL so browsers and the CDN drop cached copies when the
// shape of SearchItem changes; bump it whenever it does.
let index: Promise<SearchItem[]> | null = null;
function loadIndex() {
  index ??= fetch(`/api/search?v=${SEARCH_INDEX_VERSION}`)
    .then((response) => (response.ok ? response.json() : []))
    .then((data: unknown) =>
      Array.isArray(data) ? data.filter(isSearchItem) : [],
    )
    .catch(() => {
      index = null; // try again next time
      return [];
    });
  return index;
}

/**
 * Header search: the round button grows into a search field in place and
 * suggests matching products as you type (filtered in the browser from a
 * small cached list). Enter opens the highlighted product, or all results on
 * /products; Escape or a click outside folds it back.
 */
export function HeaderSearch() {
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const terms = searchTerms(query);
  // Products matched by name or theme come first, then those matched by
  // their description.
  const results =
    items && terms.length
      ? items
          .filter((item) => matches(item.fields, terms))
          .map((item) => ({
            item,
            primary: matchesPrimary(item.fields, terms),
          }))
          .sort((a, b) => Number(b.primary) - Number(a.primary))
          .slice(0, MAX_SUGGESTIONS)
          .map(({ item }) => item)
      : [];
  const showPanel = open && terms.length > 0 && items !== null;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    let current = true;
    loadIndex().then((list) => current && setItems(list));
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActive(-1);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      setActive(-1);
      rootRef.current
        ?.querySelector<HTMLElement>(".tl-hsearch-button")
        ?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      current = false;
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const go = (href: string) => {
    router.push(href);
    close();
  };

  const allResultsHref = () =>
    `/products?q=${encodeURIComponent(query.trim())}`;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const picked = results[active]?.href;
    if (picked) go(picked);
    else if (query.trim()) go(allResultsHref());
    // Nothing typed yet: stay here with the cursor in the field.
    else inputRef.current?.focus();
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      // -1 is the field itself; wrap around the suggestions.
      setActive((index) => {
        const next = index + step;
        if (next < -1) return results.length - 1;
        if (next >= results.length) return -1;
        return next;
      });
    }
  };

  return (
    <search ref={rootRef} className="tl-hsearch">
      <form
        action="/products"
        method="get"
        className="tl-hsearch-form"
        data-open={open ? "" : undefined}
        onSubmit={submit}
      >
        <input
          ref={inputRef}
          type="search"
          name="q"
          maxLength={80}
          placeholder="Tìm sách vải…"
          aria-label="Tìm sách vải"
          enterKeyHint="search"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-activedescendant={
            active >= 0 ? `${listId}-${active}` : undefined
          }
          tabIndex={open ? 0 : -1}
          aria-hidden={open ? undefined : true}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
          }}
          onKeyDown={onInputKeyDown}
        />
        {/* A plain button while closed, so it never submits the form (and
            leaves the page) before the field is open. */}
        <button
          type={open ? "submit" : "button"}
          className="tl-hsearch-button"
          aria-label={open ? "Tìm" : "Mở ô tìm sách vải"}
          aria-expanded={open}
          onClick={open ? undefined : () => setOpen(true)}
        >
          <Search />
        </button>
      </form>

      <div className="tl-hsearch-panel" data-open={showPanel ? "" : undefined}>
        <div id={listId} role="listbox" aria-label="Gợi ý sản phẩm">
          {results.map((item, index) => (
            <div
              key={item.href}
              id={`${listId}-${index}`}
              role="option"
              tabIndex={-1}
              aria-selected={index === active}
              className="tl-hsearch-item"
              onPointerEnter={() => setActive(index)}
              // Keep focus in the field; the option is chosen on click.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => go(item.href)}
              onKeyDown={(event) => event.key === "Enter" && go(item.href)}
            >
              <span className="tl-hsearch-thumb">
                {item.image && (
                  <Image src={item.image} alt="" fill sizes="48px" />
                )}
              </span>
              <span className="tl-hsearch-text">
                <span className="tl-hsearch-name">{item.name}</span>
                {item.theme && (
                  <span className="tl-hsearch-theme">{item.theme}</span>
                )}
              </span>
              {item.price && (
                <span className="tl-hsearch-price">{item.price}</span>
              )}
            </div>
          ))}
        </div>
        {showPanel && !results.length && (
          <p className="tl-hsearch-empty">
            Chưa có sách vải nào khớp với “{query.trim()}”.
          </p>
        )}
        <Link
          href={allResultsHref()}
          tabIndex={-1}
          className="tl-hsearch-all"
          onClick={close}
        >
          Xem tất cả kết quả cho “{query.trim()}”
        </Link>
      </div>
    </search>
  );
}
