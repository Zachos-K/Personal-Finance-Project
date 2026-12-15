namespace PersonalFinance.Application.Analytics;

public class MonthlySummaryResponse
{
    public int Year { get; set; }

    public int Month { get; set; }

    public decimal TotalSpent { get; set; }

    public int ExpenseCount { get; set; }

    public decimal? BudgetAmount { get; set; }

    public decimal? RemainingBudget { get; set; }

    public decimal? BudgetUsedPercentage { get; set; }

    public IReadOnlyList<CategorySpendingResponse> SpendingByCategory { get; set; } = Array.Empty<CategorySpendingResponse>();
}