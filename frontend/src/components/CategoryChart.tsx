import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type {
  CategorySpendingResponse,
} from "../types/analytics";

import { formatCurrency } from "../utils/formatCurrency";

interface CategoryChartProps {
  categories: CategorySpendingResponse[];
}

const COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#f43f5e",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

export default function CategoryChart({
  categories,
}: CategoryChartProps) {
  const data = categories.map((category, index) => ({
    ...category,
    categoryName: category.categoryName ?? "Uncategorized",
    fill: COLORS[index % COLORS.length],
  }));

  const total = data.reduce(
    (sum, category) => sum + category.totalSpent,
    0
  );

  return (
    <section
      className="dashboard-panel chart-panel"
      id="categories"
    >
      <div className="panel-heading">
        <h2>Spending by category</h2>
      </div>

      <p className="chart-subtitle">
        Distribution of your expenses
      </p>

      {total > 0 ? (
        <>
          <div className="donut-container">
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="totalSpent"
                  nameKey="categoryName"
                  cx="50%"
                  cy="50%"
                  innerRadius={72}
                  outerRadius={100}
                  paddingAngle={2}
                  stroke="none"
                />

                <Tooltip
                  formatter={(value) =>
                    formatCurrency(Number(value))
                  }
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                  }}
                  itemStyle={{
                    color: "var(--text)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="donut-center">
              <span>Total</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
          </div>

          <div className="category-legend">
            {data.map((category) => (
              <div
                className="legend-row"
                key={category.categoryId}
              >
                <div className="legend-name">
                  <span
                    className="legend-dot"
                    style={{
                      backgroundColor: category.fill,
                    }}
                  />

                  <div>
                    <strong>{category.categoryName}</strong>

                    <small>
                      {category.expenseCount}{" "}
                      {category.expenseCount === 1
                        ? "transaction"
                        : "transactions"}
                    </small>
                  </div>
                </div>

                <div className="legend-amount">
                  <strong>
                    {formatCurrency(category.totalSpent)}
                  </strong>

                  <small>
                    {(
                      (category.totalSpent / total) *
                      100
                    ).toFixed(1)}
                    %
                  </small>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="empty-state">
          No expenses recorded for this month.
        </p>
      )}
    </section>
  );
}