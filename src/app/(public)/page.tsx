import type { Metadata } from "next";
import { getSite } from "@/modules/catalog/queries";
import { Landing } from "@/modules/landing/view";
import {
  openGraphDefaults,
  SEO_DESCRIPTION,
  SEO_TAGLINE,
} from "@/modules/site/seo";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const title = `${site.brand} – ${SEO_TAGLINE}`;
  return {
    title: { absolute: title },
    description: SEO_DESCRIPTION,
    alternates: { canonical: "/" },
    verification: {
      google: "RN2gB2yiSqxyNLxg39stL_2a3DAWzb0GIwnYZ9MKD1c",
    },
    openGraph: {
      ...openGraphDefaults(site.brand),
      title,
      description: SEO_DESCRIPTION,
      url: "/",
      images: [
        {
          url: "/tulip/homepage-og.png",
          width: 1734,
          height: 907,
          alt: "Bé và thỏ khám phá sách vải handmade của Tulip Store",
        },
      ],
    },
  };
}

export default Landing;
