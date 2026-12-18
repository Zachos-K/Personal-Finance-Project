import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { getMonthlySummary } from "../api/analyticsService";

import { formatCurrency } from "../utils/formatCurrency";

interface MonthlyExpensesChartProps {
  year: number;
  month: number;
  token: string;
  currentTotal: number;
}

interface ChartData {
  month: string;
  expenses: number;
}

export default function MonthlyExpensesChart({
  year,
  month,
  token,
  currentTotal,
}: MonthlyExpensesChartProps) {
  const [data, setData] = useState<ChartData[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadChart() {
      try {
        const dates = Array.from(
          { length: 6 },
          (_, index) =>
            new Date(year, month - 1 - (5 - index), 1)
        );

        const results = await Promise.all(
          dates.map(async (date, index) => {
            const expenses =
              index === 5
                ? currentTotal
                : (
                    await getMonthlySummary(
                      date.getFullYear(),
                      date.getMonth() + 1,
                      token,
                      controller.signal
                    )
                  ).totalSpent;

            return {
              month: date.toLocaleDateString("en-US", {
                month: "short",
              }),
              expenses,
            };
          })
        );

        if (!controller.signal.aborted) {
          setData(results);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
        }
      }
    }

    loadChart();

    return () => controller.abort();
  }, [year, month, token, currentTotal]);

  return (
    <section className="dashboard-panel chart-panel">
      <div className="panel-heading">
        <h2>Monthly expenses</h2>
      </div>

      <p className="chart-subtitle">
        Last six months
      </p>

      {error ? (
        <p role="alert">Unable to load monthly expenses.</p>
      ) : data.length === 0 ? (
        <p role="status">Loading chart...</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={data}
            margin={{ top: 15, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="var(--border)"
            />

            <XAxis
              dataKey="month"
              tick={{ fill: "var(--secondary)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              width={65}
              tick={{ fill: "var(--secondary)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) =>
                `€${new Intl.NumberFormat("en", {
                  notation: "compact",
                }).format(Number(value))}`
              }
            />

            <Tooltip
              cursor={{ fill: "rgba(16, 185, 129, 0.08)" }}
              formatter={(value) => [
                formatCurrency(Number(value)),
                "Expenses",
              ]}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                color: "var(--text)",
              }}
              itemStyle={{
                color: "var(--text)",
              }}
            />

            <Bar
              dataKey="expenses"
              fill="#10b981"
              radius={[7, 7, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}