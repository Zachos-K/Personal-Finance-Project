namespace PersonalFinance.Application.Expenses;

public class PagedExpenseResponse
{
    public IReadOnlyList<ExpenseResponse> Items { get; set; } = Array.Empty<ExpenseResponse>();

    public int Page { get; set; }

    public int PageSize { get; set; }

    public int TotalItems { get; set; }

    public int TotalPages { get; set; }
}