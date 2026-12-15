using Microsoft.EntityFrameworkCore;
using PersonalFinance.Application.Analytics;
using PersonalFinance.Application.Interfaces;
using PersonalFinance.Infrastructure.Persistence;

namespace PersonalFinance.Infrastructure.Analytics;

public class AnalyticsService : IAnalyticsService
{
    private readonly ApplicationDbContext _dbContext;

    public AnalyticsService(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<MonthlySummaryResponse> GetMonthlySummaryAsync(
        Guid userId,
        int year,
        int month)
    {
        ValidateYearAndMonth(year, month);

        var startDate = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);

        var endDate = startDate.AddMonths(1);

        var spendingByCategory = await _dbContext.Expenses
            .AsNoTracking()
            .Where(expense =>
                expense.UserId == userId &&
                expense.Date >= startDate &&
                expense.Date < endDate)
            .GroupBy(expense => new
            {
                expense.CategoryId,
                expense.Category.Name
            })
            .Select(group => new CategorySpendingResponse
            {
                CategoryId = group.Key.CategoryId,
                CategoryName = group.Key.Name,
                TotalSpent = group.Sum(expense => expense.Amount),
                ExpenseCount = group.Count()
            })
            .OrderByDescending(category => category.TotalSpent)
            .ThenBy(category => category.CategoryId)
            .ToListAsync();

        var totalSpent =
            spendingByCategory.Sum(category =>
                category.TotalSpent);

        var expenseCount =
                spendingByCategory.Sum(category =>
                    category.ExpenseCount);

        var budgetAmount =
                await _dbContext.Budgets
                    .AsNoTracking()
                    .Where(budget =>
                        budget.UserId == userId &&
                        budget.Year == year &&
                        budget.Month == month)
                    .Select(budget =>
                        (decimal?)budget.Amount)
                    .SingleOrDefaultAsync();

        decimal? remainingBudget = null;

        decimal? budgetUsedPercentage = null;

        if (budgetAmount.HasValue)
        {
            remainingBudget =
                budgetAmount.Value - totalSpent;

            if (budgetAmount.Value > 0)
            {
                budgetUsedPercentage = Math.Round(
                    totalSpent / budgetAmount.Value * 100,
                    2);
            }
        }

        return new MonthlySummaryResponse
        {
            Year = year,
            Month = month,
            TotalSpent = totalSpent,
            ExpenseCount = expenseCount,
            BudgetAmount = budgetAmount,
            RemainingBudget = remainingBudget,
            BudgetUsedPercentage = budgetUsedPercentage,
            SpendingByCategory = spendingByCategory
        };
    }

    private static void ValidateYearAndMonth(
        int year,
        int month)
    {
        if (year < 2000 || year > 2100)
        {
            throw new ArgumentException(
                "Year must be between 2000 and 2100.");
        }

        if (month < 1 || month > 12)
        {
            throw new ArgumentException(
                "Month must be between 1 and 12.");
        }
    }
}