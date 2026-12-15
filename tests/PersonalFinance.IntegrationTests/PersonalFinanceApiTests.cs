using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using PersonalFinance.Application.Analytics;
using PersonalFinance.Application.Auth;
using PersonalFinance.Application.Categories;
using PersonalFinance.Infrastructure.Persistence;
using Testcontainers.PostgreSql;
using Xunit;

namespace PersonalFinance.IntegrationTests;

public class PersonalFinanceApiTests
{
    [Fact]
    public async Task PersonalFinanceFlow_WorksWithUserIsolation()
    {
        // Start temporary PostgreSQL
        await using var postgres =
            new PostgreSqlBuilder("postgres:16")
                .WithDatabase("personalfinance_test")
                .Build();

        await postgres.StartAsync();

        // Start test API
        using var rootFactory =
            new WebApplicationFactory<Program>();

        using var factory =
            rootFactory.WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<
                        DbContextOptions<ApplicationDbContext>>();

                    services.RemoveAll<ApplicationDbContext>();

                    services.AddDbContext<ApplicationDbContext>(
                        options => options.UseNpgsql(
                            postgres.GetConnectionString()));
                });
            });

        // Apply migrations to the test database
        await using (var scope =
            factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider
                .GetRequiredService<ApplicationDbContext>();

            Assert.Equal(
                postgres.GetConnectionString(),
                db.Database.GetConnectionString());

            await db.Database.MigrateAsync();
        }

        using var client = factory.CreateClient(
            new WebApplicationFactoryClientOptions
            {
                BaseAddress = new Uri("https://localhost")
            });

        // Test unauthorized access
        var unauthorized =
            await client.GetAsync("/api/expenses");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            unauthorized.StatusCode);

        // Register and login User A
        var tokenA = await RegisterAndLoginAsync(
            client,
            "usera@test.com");

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer", tokenA);

        // Create category
        var categoryResponse =
            await client.PostAsJsonAsync(
                "/api/categories",
                new { name = "Food" });

        Assert.Equal(
            HttpStatusCode.Created,
            categoryResponse.StatusCode);

        var category =
            await categoryResponse.Content
                .ReadFromJsonAsync<CategoryResponse>();

        Assert.NotNull(category);

        // Create expense
        var expenseResponse =
            await client.PostAsJsonAsync(
                "/api/expenses",
                new
                {
                    categoryId = category!.Id,
                    amount = 50m,
                    description = "Supermarket",
                    date = new DateTime(
                        2026, 12, 10,
                        12, 0, 0,
                        DateTimeKind.Utc)
                });

        Assert.Equal(
            HttpStatusCode.Created,
            expenseResponse.StatusCode);

        // Set monthly budget
        var budgetResponse =
            await client.PutAsJsonAsync(
                "/api/budgets/2026/12",
                new { amount = 1000m });

        Assert.Equal(
            HttpStatusCode.OK,
            budgetResponse.StatusCode);

        // Verify analytics
        var summary =
            await client.GetFromJsonAsync<
                MonthlySummaryResponse>(
                    "/api/analytics/monthly/2026/12");

        Assert.NotNull(summary);

        Assert.Equal(50m, summary!.TotalSpent);
        Assert.Equal(1, summary.ExpenseCount);
        Assert.Equal<decimal?>(1000m, summary.BudgetAmount);
        Assert.Equal<decimal?>(950m, summary.RemainingBudget);
        Assert.Equal<decimal?>(5m, summary.BudgetUsedPercentage);

        // Register and login User B
        client.DefaultRequestHeaders.Authorization = null;

        var tokenB = await RegisterAndLoginAsync(
            client,
            "userb@test.com");

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer", tokenB);

        // Verify user isolation
        var secondUserSummary =
            await client.GetFromJsonAsync<
                MonthlySummaryResponse>(
                    "/api/analytics/monthly/2026/12");

        Assert.NotNull(secondUserSummary);

        Assert.Equal(0m, secondUserSummary!.TotalSpent);
        Assert.Equal(0, secondUserSummary.ExpenseCount);
        Assert.Null(secondUserSummary.BudgetAmount);
        Assert.Empty(secondUserSummary.SpendingByCategory);

        // User B cannot access User A's category
        var forbiddenCategory =
            await client.GetAsync(
                $"/api/categories/{category.Id}");

        Assert.Equal(
            HttpStatusCode.NotFound,
            forbiddenCategory.StatusCode);
    }

    private static async Task<string> RegisterAndLoginAsync(
        HttpClient client,
        string email)
    {
        var credentials = new
        {
            email,
            password = "IntegrationTest123!"
        };

        var registerResponse =
            await client.PostAsJsonAsync(
                "/api/auth/register",
                credentials);

        Assert.Equal(
            HttpStatusCode.OK,
            registerResponse.StatusCode);

        var loginResponse =
            await client.PostAsJsonAsync(
                "/api/auth/login",
                credentials);

        Assert.Equal(
            HttpStatusCode.OK,
            loginResponse.StatusCode);

        var auth =
            await loginResponse.Content
                .ReadFromJsonAsync<AuthResponse>();

        Assert.NotNull(auth);
        Assert.False(
            string.IsNullOrWhiteSpace(auth!.Token));

        return auth.Token;
    }
}