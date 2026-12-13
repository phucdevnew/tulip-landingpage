import { CATEGORIES } from "@/modules/catalog/categories";
import { PageClouds } from "@/modules/site/decor";

/**
 * Shown the moment a catalog link is clicked. The list reads its query
 * string, so it renders per request; this skeleton is prefetched instead,
 * and keeps the real page's layout so nothing jumps when the list arrives.
 */
export default function Loading() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Đang tải sách vải…
      </p>
      <PageClouds />
      <section className="tl-pagehead" aria-hidden="true">
        <div className="tl-wrap tl-pagehead-inner">
          <div className="tl-pagehead-copy">
            <span className="tl-skel" style={{ width: 140, height: 16 }} />
            <span className="tl-skel tl-skel-title" />
            <span className="tl-skel" style={{ width: "min(520px, 80vw)" }} />
            <span className="tl-skel" style={{ width: "min(380px, 60vw)" }} />
          </div>
          <span className="tl-skel tl-skel-search" />
        </div>
      </section>
      <section className="tl-wrap tl-filters" aria-hidden="true">
        <div className="tl-chips">
          {["Tất cả", ...CATEGORIES.map((category) => category.name)].map(
            (name) => (
              <span key={name} className="tl-chip">
                {name}
              </span>
            ),
          )}
        </div>
      </section>
      <section className="tl-wrap tl-results" aria-hidden="true">
        <div className="tl-grid">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed placeholders
              key={index}
              className="tl-card tl-card-listing"
            >
              <div className="tl-card-link">
                <div className="tl-card-well tl-skel-well" />
                <div className="tl-card-body">
                  <span className="tl-skel" style={{ width: "40%" }} />
                  <span
                    className="tl-skel"
                    style={{ width: "75%", height: 20 }}
                  />
                  <span className="tl-skel" style={{ width: "90%" }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
