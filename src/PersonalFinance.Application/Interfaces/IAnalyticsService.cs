using PersonalFinance.Application.Analytics;

namespace PersonalFinance.Application.Interfaces;

public interface IAnalyticsService
{
    Task<MonthlySummaryResponse> GetMonthlySummaryAsync(
        Guid userId,
        int year,
        int month
    );
}