import type { BadgeKey, CategorySlug } from "@/modules/catalog/categories";

export type Product = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  image_path: string | null;
  image_alt: string;
  gallery_paths: string[];
  video_url: string | null;
  published: boolean;
  updated_at: string;
  category: CategorySlug | null;
  price: number | null;
  price_is_from: boolean;
  badge: BadgeKey | null;
  /** Lowercase `#rrggbb`, or null for the default card background. */
  card_color: string | null;
  /** Slot 1-4 in the homepage featured grid, or null when not pinned. */
  home_position: number | null;
  spec_size: string;
  spec_pages: string;
  spec_material: string;
  spec_age: string;
  spec_care: string;
};

export type SiteContent = {
  id: number;
  brand: string;
  headline: string;
  intro: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      admins: {
        Row: { user_id: string };
        Insert: { user_id: string };
        Update: { user_id?: string };
        Relationships: [];
      };
      products: {
        Row: Product;
        Insert: Pick<Product, "slug" | "name" | "summary" | "description"> &
          Partial<Product>;
        Update: Partial<Product>;
        Relationships: [];
      };
      site_content: {
        Row: SiteContent;
        Insert: SiteContent;
        Update: Partial<SiteContent>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: { is_catalog_admin: { Args: never; Returns: boolean } };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
