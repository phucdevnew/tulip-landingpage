import Link from "next/link";
import type { SiteContent } from "@/lib/supabase/database";
import { CATEGORIES } from "@/modules/catalog/categories";
import { BrandMark } from "./brand";
import { Mail, Phone, Pin } from "./icons";

export function SiteFooter({ site }: { site: SiteContent }) {
  const email = site.contact_email?.trim();
  const phone = site.contact_phone?.trim();
  const address = site.contact_address?.trim();
  const hasContact = Boolean(email || phone || address);
  return (
    <footer className="tl-footer">
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="tl-footer-wave"
      >
        <path
          d="M0 80V52C38 22 96 20 132 46C160 12 230 8 262 44C294 14 352 12 384 48C420 10 494 8 530 46C566 14 630 12 662 46C700 8 776 6 812 44C846 12 912 10 944 46C980 10 1054 8 1090 46C1124 14 1188 12 1220 48C1254 18 1310 18 1340 44C1370 26 1410 24 1440 38V80Z"
          fill="#FBE3EE"
        />
      </svg>
      <div className="tl-footer-inner">
        <p className="tl-footer-slogan">Tạm biệt, hẹn gặp lại mẹ và bé nhé!</p>
        <div className="tl-footer-card">
          <div className="tl-footer-col">
            <Link href="/" aria-label={`${site.brand} – Trang chủ`}>
              <BrandMark brand={site.brand} />
            </Link>
            <p className="tl-footer-about">
              Sách vải handmade cho bé: quiet book, busy book, đồ chơi giáo dục
              và đồ chơi thông minh làm thủ công từ vải nỉ mềm.
            </p>
          </div>
          <nav aria-label="Cửa hàng" className="tl-footer-col">
            <span className="tl-footer-title">Cửa hàng</span>
            <Link href="/products">Tất cả sách vải</Link>
            {CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/products?chu-de=${category.slug}`}
              >
                {category.slug === "nha-bup-be"
                  ? "Dollhouse quiet book"
                  : category.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Về Tulip" className="tl-footer-col">
            <span className="tl-footer-title">Tulip</span>
            <Link href="/about">Câu chuyện của chúng tôi</Link>
            <Link href="/about#quy-trinh">Quy trình chế tác</Link>
            {hasContact && <a href="#lien-he">Liên hệ</a>}
          </nav>
          {hasContact && (
            <address id="lien-he" className="tl-footer-col">
              <span className="tl-footer-title">Liên hệ</span>
              {email && (
                <a className="tl-contact" href={`mailto:${email}`}>
                  <span className="tl-contact-icon">
                    <Mail />
                  </span>
                  {email}
                </a>
              )}
              {phone && (
                <a
                  className="tl-contact"
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                >
                  <span
                    className="tl-contact-icon"
                    style={{ background: "#FCEBF0" }}
                  >
                    <Phone />
                  </span>
                  {phone}
                </a>
              )}
              {address && (
                <span className="tl-contact">
                  <span
                    className="tl-contact-icon"
                    style={{ background: "#EEF7D2" }}
                  >
                    <Pin />
                  </span>
                  {address}
                </span>
              )}
            </address>
          )}
        </div>
        <small className="tl-footer-copy">
          © {new Date().getFullYear()} {site.brand}
        </small>
      </div>
    </footer>
  );
}
