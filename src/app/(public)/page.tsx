import type { Metadata } from "next";
import { getSite } from "@/modules/catalog/queries";
import { Landing } from "@/modules/landing/view";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    title: { absolute: site.headline },
    description: site.intro,
    alternates: { canonical: "/" },
    openGraph: {
      title: site.headline,
      description: site.intro,
      url: "/",
      type: "website",
      locale: "vi_VN",
    },
  };
}

export default Landing;
