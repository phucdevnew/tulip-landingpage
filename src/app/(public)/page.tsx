import type { Metadata } from "next";
import { getSite } from "@/modules/catalog/queries";
import { Landing } from "@/modules/landing/view";
import { SEO_DESCRIPTION, SEO_TAGLINE } from "@/modules/site/seo";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const title = `${site.brand} – ${SEO_TAGLINE}`;
  return {
    title: { absolute: title },
    description: SEO_DESCRIPTION,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description: SEO_DESCRIPTION,
      url: "/",
      type: "website",
      locale: "vi_VN",
    },
  };
}

export default Landing;
