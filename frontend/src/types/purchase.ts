
export type PurchaseStatus = "RECEIVED" | "CANCELLED";

export interface PurchaseItemCreate {
  product_id: number;
  quantity: number;
  unit_cost: number;
}

export interface PurchaseCreate {
  supplier_id: number;
  items: PurchaseItemCreate[];
}

export interface PurchaseItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_cost: number | string;
  subtotal: number | string;
}

export interface Purchase {
  id: number;
  supplier_id: number;
  status: PurchaseStatus;
  total_amount: number | string;
  created_at: string;
  updated_at: string;
  items: PurchaseItem[];
}

export interface PurchasePagination {
  items: Purchase[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
