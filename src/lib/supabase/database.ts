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
};

export type SiteContent = {
  id: number;
  brand: string;
  headline: string;
  intro: string;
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
