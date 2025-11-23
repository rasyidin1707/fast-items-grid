export type Item = {
  id: number;
  name: string;
  category: string;
  status: string;
  price: number;
  quantity: number;
  customer_name: string;
  country: string;
  details?: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

export type ItemsResponse = {
  items: Item[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type ItemsQuery = {
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  search?: string;
  status?: string | null;
  category?: string | null;
  country?: string | null;
};

export const STATUS_OPTIONS = ["pending", "completed", "cancelled", "processing"];
export const CATEGORY_OPTIONS = ["electronics", "fashion", "home", "sports", "beauty", "grocery"];
export const COUNTRY_OPTIONS = ["US", "GB", "DE", "FR", "CA", "AU", "BR", "IN"];
