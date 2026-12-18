export interface ExpenseResponse {
  id: string;
  categoryId: string;
  categoryName: string | null;
  amount: number;
  description: string | null;
  date: string;
  createdAt: string;
}

export interface PagedExpenseResponse {
  items: ExpenseResponse[] | null;
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface CreateExpenseRequest {
  categoryId: string;
  amount: number;
  description: string;
  date: string;
}

export interface CategoryResponse {
  id: string;
  name: string | null;
}

export interface ExpenseQueryParameters {
  CategoryId?: string;
  Year?: number;
  Month?: number;
  FromDate?: string;
  ToDate?: string;
  SortBy?: string;
  SortDirection?: string;
  Page?: number;
  PageSize?: number;
}