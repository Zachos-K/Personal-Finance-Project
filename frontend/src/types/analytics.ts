export interface CategorySpendingResponse {
    categoryId: string;
    categoryName: string | null;
    totalSpent: number;
    expenseCount: number;
}

export interface MonthlySummaryResponse {
    year: number;
    month: number;
    totalSpent: number;
    expenseCount: number;
    budgetAmount: number | null;
    remainingBudget: number | null;
    budgetUsedPercentage: number | null;
    spendingByCategory: CategorySpendingResponse[] | null;
}