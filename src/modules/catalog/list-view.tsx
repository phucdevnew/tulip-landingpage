import Link from "next/link";
import type { Product } from "@/lib/supabase/database";
import { PageClouds } from "@/modules/site/decor";
import { ChevronLeft, ChevronRight, Search } from "@/modules/site/icons";
import { absoluteUrl, breadcrumbs, jsonLd } from "@/modules/site/seo";
import { CATEGORIES, type Category, findCategory } from "./categories";
import { ProductCard } from "./product-card";
import { getProducts } from "./queries";
import { AutoSubmitSelect } from "./sort-select";

const PAGE_SIZE = 12;
const SORTS = {
  "moi-nhat": "Mới nhất",
  "gia-tang": "Giá tăng dần",
  "gia-giam": "Giá giảm dần",
} as const;
type Sort = keyof typeof SORTS;

type Query = {
  category?: Category;
  q: string;
  sort: Sort;
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

function single(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

/** Lowercase without Vietnamese diacritics, so "lau dai" finds "Lâu đài". */
function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}

function catalogHref({ category, q, sort, page }: Partial<Query>) {
  const params = new URLSearchParams();
  if (category) params.set("chu-de", category.slug);
  if (q) params.set("q", q);
  if (sort && sort !== "moi-nhat") params.set("sap-xep", sort);
  if (page && page > 1) params.set("trang", String(page));
  const search = params.toString();
  return search ? `/products?${search}` : "/products";
}

function applyQuery(products: Product[], { category, q, sort }: Query) {
  const terms = fold(q).split(/\s+/).filter(Boolean);
  const list = products.filter((product) => {
    if (category && product.category !== category.slug) return false;
    if (!terms.length) return true;
    const theme = findCategory(product.category);
    // Every Tulip book is a fabric quiet/busy book, so the generic search
    // phrases match all of them.
    const haystack = fold(
      `${product.name} ${product.summary} ${theme?.name ?? ""} ${theme?.label ?? ""} sách vải quiet book busy book đồ chơi`,
    );
    return terms.every((term) => haystack.includes(term));
  });
  if (sort === "moi-nhat") return list;
  const direction = sort === "gia-tang" ? 1 : -1;
  return list.toSorted((a, b) => {
    if (a.price === null || b.price === null)
      return (a.price === null ? 1 : 0) - (b.price === null ? 1 : 0);
    return (a.price - b.price) * direction;
  });
}

export async function Catalog({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const sortParam = single(params["sap-xep"]);
  const query: Query = {
    category: findCategory(single(params["chu-de"])),
    q: single(params.q).trim().slice(0, 80),
    sort: sortParam in SORTS ? (sortParam as Sort) : "moi-nhat",
    page: Math.max(1, Number.parseInt(single(params.trang), 10) || 1),
  };
  const list = applyQuery(await getProducts(), query);
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(query.page, totalPages);
  const shown = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <PageClouds />
      <section className="tl-pagehead">
        <div className="tl-wrap tl-pagehead-inner">
          <div className="tl-pagehead-copy">
            <nav aria-label="Đường dẫn" className="tl-crumbs">
              <Link href="/">Trang chủ</Link>
              <span aria-hidden="true">/</span>
              {query.category ? (
                <>
                  <Link href="/products">Sản phẩm</Link>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">{query.category.name}</span>
                </>
              ) : (
                <span aria-current="page">Sản phẩm</span>
              )}
            </nav>
            <h1>{query.category?.label ?? "Tất cả sách vải"}</h1>
            <p>
              {query.category?.intro ??
                "Bốn thế giới nhỏ để bé chọn: dollhouse quiet book nhà búp bê, sách vải công chúa, sách vải thời trang thay đồ búp bê và sách vải làm riêng cho bé."}
            </p>
          </div>
          <search id="tim-kiem" className="tl-search">
            <form action="/products">
              {query.category && (
                <input
                  type="hidden"
                  name="chu-de"
                  value={query.category.slug}
                />
              )}
              {query.sort !== "moi-nhat" && (
                <input type="hidden" name="sap-xep" value={query.sort} />
              )}
              <label>
                <Search />
                <span className="sr-only">Tìm sách vải</span>
                <input
                  type="search"
                  name="q"
                  defaultValue={query.q}
                  maxLength={80}
                  placeholder="Tìm theo tên hoặc chủ đề…"
                />
              </label>
            </form>
          </search>
        </div>
      </section>

      <section className="tl-wrap tl-filters" aria-label="Bộ lọc">
        <nav aria-label="Lọc theo chủ đề" className="tl-chips">
          {[undefined, ...CATEGORIES].map((category) => (
            <Link
              key={category?.slug ?? "all"}
              href={catalogHref({ ...query, category, page: 1 })}
              className="tl-chip"
              aria-current={
                category?.slug === query.category?.slug ? "page" : undefined
              }
            >
              {category?.name ?? "Tất cả"}
            </Link>
          ))}
        </nav>
        <div className="tl-filter-meta">
          <span role="status">{list.length} sản phẩm</span>
          <form action="/products" className="tl-sort">
            {query.category && (
              <input type="hidden" name="chu-de" value={query.category.slug} />
            )}
            {query.q && <input type="hidden" name="q" value={query.q} />}
            <label htmlFor="sap-xep">
              Sắp xếp
              <AutoSubmitSelect
                id="sap-xep"
                name="sap-xep"
                defaultValue={query.sort}
              >
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </AutoSubmitSelect>
            </label>
            <button type="submit" className="sr-only">
              Áp dụng
            </button>
          </form>
        </div>
      </section>

      <section className="tl-wrap tl-results" aria-label="Danh sách sản phẩm">
        {shown.length ? (
          <ul className="tl-grid">
            {shown.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} variant="listing" heading="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="tl-empty">
            <p>
              {query.q || query.category
                ? "Chưa tìm thấy cuốn sách nào phù hợp."
                : "Danh mục sẽ được cập nhật khi có sản phẩm mới."}
            </p>
            {(query.q || query.category) && (
              <Link href="/products" className="tl-btn tl-btn-light">
                Xem tất cả sách vải
              </Link>
            )}
          </div>
        )}
        {totalPages > 1 && (
          <nav aria-label="Phân trang" className="tl-pager">
            <div className="tl-pager-pill">
              {page > 1 ? (
                <Link
                  href={catalogHref({ ...query, page: page - 1 })}
                  aria-label="Trang trước"
                >
                  <ChevronLeft />
                </Link>
              ) : (
                <span aria-hidden="true" className="tl-pager-off">
                  <ChevronLeft />
                </span>
              )}
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <Link
                    key={number}
                    href={catalogHref({ ...query, page: number })}
                    aria-label={`Trang ${number}`}
                    aria-current={number === page ? "page" : undefined}
                  >
                    {number}
                  </Link>
                ),
              )}
              {page < totalPages ? (
                <Link
                  href={catalogHref({ ...query, page: page + 1 })}
                  aria-label="Trang sau"
                >
                  <ChevronRight />
                </Link>
              ) : (
                <span aria-hidden="true" className="tl-pager-off">
                  <ChevronRight />
                </span>
              )}
            </div>
            <span>
              Trang {page} / {totalPages}
            </span>
          </nav>
        )}
      </section>
      <script type="application/ld+json">
        {jsonLd([
          breadcrumbs([
            { name: "Trang chủ", path: "/" },
            { name: "Sản phẩm", path: "/products" },
            ...(query.category
              ? [
                  {
                    name: query.category.label,
                    path: `/products?chu-de=${query.category.slug}`,
                  },
                ]
              : []),
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: query.category?.label ?? "Sách vải Tulip",
            itemListElement: shown.map((product, index) => ({
              "@type": "ListItem",
              position: (page - 1) * PAGE_SIZE + index + 1,
              name: product.name,
              url: absoluteUrl(`/products/${product.slug}`),
            })),
          },
        ])}
      </script>
    </>
  );
}
