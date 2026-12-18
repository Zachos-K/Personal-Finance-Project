import apiClient from "./apiClient";

import type {
  ExpenseResponse,
  PagedExpenseResponse,
  CreateExpenseRequest,
  ExpenseQueryParameters,
  CategoryResponse,
} from "../types/expense";

export async function getExpenses(
  parameters: ExpenseQueryParameters,
  token: string,
  signal?: AbortSignal
): Promise<PagedExpenseResponse> {
  const response =
    await apiClient.get<PagedExpenseResponse>(
      "/expenses",
      {
        params: parameters,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal,
      }
    );

  return response.data;
}

export async function createExpense(
  request: CreateExpenseRequest,
  token: string
): Promise<ExpenseResponse> {
  const response =
    await apiClient.post<ExpenseResponse>(
      "/expenses",
      request,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

  return response.data;
}

export async function getCategories(
  token: string,
  signal?: AbortSignal
): Promise<CategoryResponse[]> {
  const response =
    await apiClient.get<CategoryResponse[]>(
      "/categories",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal,
      }
    );

  return response.data;
}