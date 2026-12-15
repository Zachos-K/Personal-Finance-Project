namespace PersonalFinance.Application.Analytics;

public class CategorySpendingResponse
{
    public Guid CategoryId { get; set; }

    public string CategoryName { get; set; } = string.Empty;

    public decimal TotalSpent { get; set; }

    public int ExpenseCount { get; set; }
}