import { ExternalLink, LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { LOGO } from "@/modules/site/brand";
import { signOut } from "./actions";
import { FlashToast } from "./flash-toast";
import { AdminNav } from "./nav";

/** Signed-in admin frame: section sidebar (top bar on small screens) + page. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/admin" className="admin-brand">
          <Image src={LOGO} alt="" width={44} height={44} />
          <span>
            Tulip
            <small className="admin-brand-sub">Quản trị</small>
          </span>
        </Link>
        <AdminNav />
        <div className="admin-side-foot">
          <Link href="/" className="admin-side-link">
            <ExternalLink aria-hidden="true" />
            Xem website
          </Link>
          <form action={signOut}>
            <button type="submit" className="admin-side-link">
              <LogOut aria-hidden="true" />
              Đăng xuất
            </button>
          </form>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
      <Suspense>
        <FlashToast />
      </Suspense>
    </div>
  );
}

/** Page title row with an optional description and primary action. */
export function PageHead({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="admin-head">
      <div>
        <h1 className="admin-title">{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}
