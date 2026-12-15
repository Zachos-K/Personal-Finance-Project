using System.Reflection;
using PersonalFinance.Application.Analytics;
using Xunit;

namespace PersonalFinance.UnitTests.Analytics;

public class BudgetCalculatorTests
{
    [Fact]
    public void CalculateRemainingBudget_ReturnCorrectAmount()
    {
        //Arrange
        decimal budget = 1000m;
        decimal totalSpent = 650m;

        //Act
        var result = BudgetCalculator.CalculateRemainingBudget( budget, totalSpent);

        //Assert
        Assert.Equal<decimal?>( 350m, result);
    }

    [Fact]
    public void CalculateRemainingBudget_ReturnNegativeWhenExceeded()
    {
        var result = BudgetCalculator.CalculateRemainingBudget( 1000m, 1200m);

        Assert.Equal<decimal?>(-200m, result);
    }

    [Fact]
    public void CalculateRemainingBudget_ReturnsNullWithoutBudget()
    {
        var result = BudgetCalculator.CalculateRemainingBudget( null, 500m);
    
        Assert.Null(result);
    }

    [Fact]
    public void CalculateUsedPercentage_ReturnsCorrectPercentage()
    {
        var result = BudgetCalculator.CalculateUsedPercentage( 1000m, 650m);

        Assert.Equal<decimal?>(65m, result);
    }

    [Fact]
    public void CalculateUsedPercentage_ReturnsNullWithoutBudget()
    {
        var result = BudgetCalculator.CalculateUsedPercentage( null, 500m);

        Assert.Null(result);
    }

    [Fact]
    public void CalculateUsedPercentage_ReturnsNullForZeroBudget()
    {
        var result =
            BudgetCalculator.CalculateUsedPercentage(
                0m,
                500m);

        Assert.Null(result);
    }

    [Fact]
    public void CalculateUsedPercentage_ReturnsRoundedPercentage()
    {
        var result = BudgetCalculator.CalculateUsedPercentage( 300m, 100m);

        Assert.Equal<decimal?>(33.33m, result);
    }

    [Theory]
    [InlineData(1000, 0, 0)]
    [InlineData(1000, 500, 50)]
    [InlineData(1000, 1000, 100)]
    [InlineData(1000, 1500, 150)]
    public void CalculateUsedPercentage_HandlesDifferentAmounts(
        int budget,
        int totalSpent,
        int expectedPercentage)
    {
        var result =
            BudgetCalculator.CalculateUsedPercentage(
                budget,
                totalSpent);

        Assert.Equal<decimal?>(
            expectedPercentage,
            result);
    }
}