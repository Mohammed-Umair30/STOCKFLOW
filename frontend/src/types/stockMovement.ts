
export type MovementType = "IN" | "OUT";

export interface StockMovement {
  id: number;
  product_id: number;
  movement_type: MovementType;
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reference?: string | null;
  notes?: string | null;
  created_at: string;
}

export interface StockMovementCreate {
  movement_type: MovementType;
  quantity: number;
  reference?: string | null;
  notes?: string | null;
}

export interface StockMovementPagination {
  items: StockMovement[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
