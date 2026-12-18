using Microsoft.EntityFrameworkCore;
using PersonalFinance.Application.Expenses;
using PersonalFinance.Application.Interfaces;
using PersonalFinance.Domain.Entities;
using PersonalFinance.Infrastructure.Persistence;

namespace PersonalFinance.Infrastructure.Expenses;

public class ExpenseService : IExpenseService
{
    private readonly ApplicationDbContext _dbContext;

    public ExpenseService(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedExpenseResponse> GetAllAsync(
    Guid userId,
    ExpenseQueryParameters parameters)
    {
        if (parameters.Page < 1)
        {
            throw new ArgumentException(
                "Page must be greater than zero.");
        }

        if (parameters.PageSize < 1 ||
            parameters.PageSize > 100)
        {
            throw new ArgumentException(
                "PageSize must be between 1 and 100.");
        }

        if (parameters.Month.HasValue &&
            (parameters.Month < 1 || parameters.Month > 12))
        {
            throw new ArgumentException(
                "Month must be between 1 and 12.");
        }

        if (parameters.FromDate.HasValue &&
            parameters.ToDate.HasValue &&
            parameters.FromDate > parameters.ToDate)
        {
            throw new ArgumentException(
                "FromDate cannot be after ToDate.");
        }

        var query = _dbContext.Expenses
            .AsNoTracking()
            .Where(expense =>
                expense.UserId == userId);

        var search = parameters.Search?.Trim();
        if (!string.IsNullOrEmpty(search))
        {
            // Treat SQL wildcard characters as literal user input.
            var literal = search.Replace("!", "!!").Replace("%", "!%").Replace("_", "!_");
            var pattern = $"%{literal}%";
            query = query.Where(expense =>
                EF.Functions.ILike(expense.Description, pattern, "!"));
        }

        if (parameters.CategoryId.HasValue)
        {
            query = query.Where(expense =>
                expense.CategoryId ==
                parameters.CategoryId.Value);
        }

        if (parameters.Year.HasValue)
        {
            query = query.Where(expense =>
                expense.Date.Year ==
                parameters.Year.Value);
        }

        if (parameters.Month.HasValue)
        {
            query = query.Where(expense =>
                expense.Date.Month ==
                parameters.Month.Value);
        }

        if (parameters.FromDate.HasValue)
        {
            query = query.Where(expense =>
                expense.Date >=
                parameters.FromDate.Value);
        }

        if (parameters.ToDate.HasValue)
        {
            query = query.Where(expense =>
                expense.Date <=
                parameters.ToDate.Value);
        }

        var sortBy =
            parameters.SortBy.Trim().ToLowerInvariant();

        var sortDirection =
            parameters.SortDirection
                .Trim()
                .ToLowerInvariant();

        var ordered = (sortBy, sortDirection) switch
        {
            ("amount", "asc") =>
                query.OrderBy(expense =>
                    expense.Amount),

            ("amount", "desc") =>
                query.OrderByDescending(expense =>
                    expense.Amount),

            ("date", "asc") =>
                query.OrderBy(expense =>
                    expense.Date),

            ("date", "desc") =>
                query.OrderByDescending(expense =>
                    expense.Date),

            _ => throw new ArgumentException(
                "Invalid sorting options.")
        };

        var totalItems =
            await query.CountAsync();

        var totalPages =
            (int)Math.Ceiling(
                totalItems /
                (double)parameters.PageSize);

        var items =
            await ordered
                .ThenBy(expense => expense.Id)
                .Skip(
                    (parameters.Page - 1) *
                    parameters.PageSize)
                .Take(parameters.PageSize)
                .Select(expense => new ExpenseResponse
                {
                    Id = expense.Id,
                    CategoryId = expense.CategoryId,
                    CategoryName =
                        expense.Category.Name,
                    Amount = expense.Amount,
                    Description =
                        expense.Description,
                    Date = expense.Date,
                    CreatedAt =
                        expense.CreatedAt
                })
                .ToListAsync();

        return new PagedExpenseResponse
        {
            Items = items,
            Page = parameters.Page,
            PageSize = parameters.PageSize,
            TotalItems = totalItems,
            TotalPages = totalPages
        };
    }

    public async Task<ExpenseResponse?> GetByIdAsync(
        Guid userId,
        Guid expenseId)
    {
        return await _dbContext.Expenses
            .AsNoTracking()
            .Where(expense =>
                expense.Id == expenseId &&
                expense.UserId == userId)
            .Select(expense => new ExpenseResponse
            {
                Id = expense.Id,
                CategoryId = expense.CategoryId,
                CategoryName = expense.Category.Name,
                Amount = expense.Amount,
                Description = expense.Description,
                Date = expense.Date,
                CreatedAt = expense.CreatedAt
            })
            .SingleOrDefaultAsync();
    }

    public async Task<ExpenseResponse> CreateAsync(
        Guid userId,
        CreateExpenseRequest request)
    {
        ValidateExpense(
            request.CategoryId,
            request.Amount,
            request.Description,
            request.Date);

        var category =
            await _dbContext.Categories
                .AsNoTracking()
                .SingleOrDefaultAsync(category =>
                    category.Id == request.CategoryId &&
                    category.UserId == userId);

        if (category is null)
        {
            throw new KeyNotFoundException(
                "Category was not found.");
        }

        var expense = new Expense
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            CategoryId = category.Id,
            Amount = request.Amount,
            Description = request.Description.Trim(),
            Date = request.Date,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Expenses.Add(expense);

        await _dbContext.SaveChangesAsync();

        return new ExpenseResponse
        {
            Id = expense.Id,
            CategoryId = expense.CategoryId,
            CategoryName = category.Name,
            Amount = expense.Amount,
            Description = expense.Description,
            Date = expense.Date,
            CreatedAt = expense.CreatedAt
        };
    }

    public async Task<ExpenseResponse?> UpdateAsync(
        Guid userId,
        Guid expenseId,
        UpdateExpenseRequest request)
    {
        ValidateExpense(
            request.CategoryId,
            request.Amount,
            request.Description,
            request.Date);

        var expense =
            await _dbContext.Expenses
                .SingleOrDefaultAsync(expense =>
                    expense.Id == expenseId &&
                    expense.UserId == userId);

        if (expense is null)
        {
            return null;
        }

        var category =
            await _dbContext.Categories
                .AsNoTracking()
                .SingleOrDefaultAsync(category =>
                    category.Id == request.CategoryId &&
                    category.UserId == userId);

        if (category is null)
        {
            throw new KeyNotFoundException(
                "Category was not found.");
        }

        expense.CategoryId = category.Id;
        expense.Amount = request.Amount;
        expense.Description = request.Description.Trim();
        expense.Date = request.Date;

        await _dbContext.SaveChangesAsync();

        return new ExpenseResponse
        {
            Id = expense.Id,
            CategoryId = expense.CategoryId,
            CategoryName = category.Name,
            Amount = expense.Amount,
            Description = expense.Description,
            Date = expense.Date,
            CreatedAt = expense.CreatedAt
        };
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid expenseId)
    {
        var expense =
            await _dbContext.Expenses
                .SingleOrDefaultAsync(expense =>
                    expense.Id == expenseId &&
                    expense.UserId == userId);

        if (expense is null)
        {
            return false;
        }

        _dbContext.Expenses.Remove(expense);

        await _dbContext.SaveChangesAsync();

        return true;
    }

    private static void ValidateExpense(
        Guid categoryId,
        decimal amount,
        string description,
        DateTime date)
    {
        if (categoryId == Guid.Empty)
        {
            throw new ArgumentException(
                "Category is required.");
        }

        if (amount <= 0)
        {
            throw new ArgumentException(
                "Amount must be greater than zero.");
        }

        if (string.IsNullOrWhiteSpace(description))
        {
            throw new ArgumentException(
                "Description cannot be empty.");
        }

        if (date == default)
        {
            throw new ArgumentException(
                "Date is required.");
        }
    }
}
