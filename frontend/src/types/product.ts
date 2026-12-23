export interface Product {
  id: number;
  name: string;
  sku: string;
  description: string | null;
  category: string | null;
  price: number | string;
  stock_quantity: number;
  reorder_level: number;
  supplier_id: number;
  created_at: string;
  updated_at: string;
}

export interface ProductCreate {
  name: string;
  sku: string;
  description: string | null;
  category: string | null;
  price: number;
  stock_quantity: number;
  reorder_level: number;
  supplier_id: number;
}

export interface ProductUpdate {
  name?: string;
  sku?: string;
  description?: string | null;
  category?: string | null;
  price?: number;
  stock_quantity?: number;
  reorder_level?: number;
  supplier_id?: number;
}

export interface ProductPagination {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export type StockStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock";