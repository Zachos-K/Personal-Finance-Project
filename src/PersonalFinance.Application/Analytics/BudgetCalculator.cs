namespace PersonalFinance.Application.Analytics;

public static class BudgetCalculator
{
    public static decimal? CalculateRemainingBudget(
        decimal? budgetAmount,
        decimal totalSpent)
    {
        if(!budgetAmount.HasValue)
        {
            return null;
        }

        return budgetAmount.Value - totalSpent;
    }

    public static decimal? CalculateUsedPercentage(
        decimal? budgetAmount,
        decimal totalSpent)
    {
        if(!budgetAmount.HasValue || budgetAmount.Value <= 0)
        {
            return null;
        }

        return Math.Round( totalSpent / budgetAmount.Value * 100, 2);
    }
}