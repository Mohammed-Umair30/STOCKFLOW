
export interface Customer {
  id: number;
  full_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomerCreate {
  full_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  is_active: boolean;
}

export interface CustomerUpdate {
  full_name?: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  is_active?: boolean;
}

export interface CustomerPagination {
  items: Customer[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
