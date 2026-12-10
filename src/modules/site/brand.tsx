import Image from "next/image";

export const LOGO = "/tulip/fdc94b89852a82ac6d03d89d03a499db.webp";

export function BrandMark({ brand }: { brand: string }) {
  return (
    <span className="tl-brand">
      <Image src={LOGO} alt="" width={56} height={56} priority />
      <span className="tl-brand-name">
        {brand}
        <span>Handmade</span>
      </span>
    </span>
  );
}
