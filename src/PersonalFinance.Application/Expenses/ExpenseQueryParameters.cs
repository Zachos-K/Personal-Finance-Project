namespace PersonalFinance.Application.Expenses;

public class ExpenseQueryParameters
{
    public string? Search { get; set; }

    public Guid? CategoryId { get; set; }

    public int? Year { get; set; }

    public int? Month { get; set; }

    public DateTime? FromDate { get; set; }

    public DateTime? ToDate { get; set; }

    public string SortBy { get; set; } = "date";

    public string SortDirection { get; set; } = "desc";

    public int Page { get; set; } = 1;

    public int PageSize { get; set; } = 20;
}
