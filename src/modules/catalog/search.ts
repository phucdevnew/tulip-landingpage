import type { Product } from "@/lib/supabase/database";
import { findCategory } from "./categories";

/** Lowercase without Vietnamese diacritics, so "lau dai" finds "Lâu đài". */
export function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}

function lower(text: string) {
  return text.normalize("NFC").toLowerCase();
}

/** Search terms of a query, lowercased (diacritics kept). */
export function searchTerms(query: string) {
  return lower(query).split(/\s+/).filter(Boolean);
}

/**
 * What a product is searched by, lowercased with diacritics kept so accented
 * queries can match exactly: its name and theme, and the rest of its text.
 */
export type SearchFields = { primary: string; secondary: string };

export function searchFields(
  product: Pick<Product, "name" | "summary" | "category">,
): SearchFields {
  const theme = findCategory(product.category);
  return {
    primary: lower(
      `${product.name} ${theme?.name ?? ""} ${theme?.label ?? ""}`,
    ),
    // Every Tulip book is a fabric quiet/busy book, so the generic search
    // phrases match all of them.
    secondary: lower(
      `${product.summary} sách vải quiet book busy book đồ chơi`,
    ),
  };
}

/** Terms this short ("va", "h") only match names and themes. */
const MIN_SECONDARY_TERM = 3;

function words(text: string) {
  return text.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

/**
 * Whether `term` starts a word of `text`. A term typed without diacritics
 * matches any accents ("hong" finds "hồng"); one typed with them must match
 * them ("hồng" does not find "hông"). Matching word starts rather than any
 * substring keeps "hong" from finding "không" or "phòng".
 */
function startsWord(text: string, term: string) {
  const plain = fold(term);
  return plain === term
    ? words(text).some((word) => fold(word).startsWith(plain))
    : words(text).some((word) => word.startsWith(term));
}

/**
 * Whether every term matches the product: in its name or theme, or (for
 * terms of three letters or more) anywhere else in its text.
 */
export function matches(fields: SearchFields, terms: string[]) {
  return terms.every(
    (term) =>
      startsWord(fields.primary, term) ||
      (fold(term).length >= MIN_SECONDARY_TERM &&
        startsWord(fields.secondary, term)),
  );
}

/** Whether every term matches the product's name or theme alone. */
export function matchesPrimary(fields: SearchFields, terms: string[]) {
  return terms.every((term) => startsWord(fields.primary, term));
}

/** A published product as the header search suggests it. */
export type SearchItem = {
  name: string;
  href: string;
  theme: string | null;
  price: string | null;
  image: string | null;
  fields: SearchFields;
};

/** Bump when SearchItem changes, so cached copies of the old shape are skipped. */
export const SEARCH_INDEX_VERSION = 2;

const isText = (value: unknown) => typeof value === "string";
const isTextOrNull = (value: unknown) => value === null || isText(value);

/** Guards against a cached or malformed /api/search response. */
export function isSearchItem(value: unknown): value is SearchItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  const fields = item.fields as Record<string, unknown> | null | undefined;
  return (
    isText(item.name) &&
    isText(item.href) &&
    isTextOrNull(item.theme) &&
    isTextOrNull(item.price) &&
    isTextOrNull(item.image) &&
    typeof fields === "object" &&
    fields !== null &&
    isText(fields.primary) &&
    isText(fields.secondary)
  );
}
