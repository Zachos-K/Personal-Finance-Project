import { useEffect, useState } from "react";

import { Receipt } from "lucide-react";

import { getExpenses } from "../api/expenseService";

import type { ExpenseResponse } from "../types/expense";

import { formatCurrency } from "../utils/formatCurrency";

interface RecentTransactionsProps {
  year: number;
  month: number;
  token: string;
}

export default function RecentTransactions({
  year,
  month,
  token,
}: RecentTransactionsProps) {
  const [expenses, setExpenses] =
    useState<ExpenseResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadExpenses() {
      try {
        const response = await getExpenses(
          {
            Year: year,
            Month: month,
            Page: 1,
            PageSize: 5,
            SortBy: "date",
            SortDirection: "desc",
          },
          token,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setExpenses(response.items ?? []);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadExpenses();

    return () => controller.abort();
  }, [year, month, token]);

  return (
    <section
      className="dashboard-panel"
      id="transactions"
    >
      <div className="panel-heading">
        <h2>Recent transactions</h2>
      </div>

      {loading ? (
        <p role="status">Loading transactions...</p>
      ) : error ? (
        <p role="alert">Unable to load transactions.</p>
      ) : expenses.length === 0 ? (
        <p className="empty-state">
          No transactions for this month.
        </p>
      ) : (
        <div className="transaction-list">
          {expenses.map((expense) => (
            <div
              className="transaction-row"
              key={expense.id}
            >
              <div className="transaction-details">
                <div className="transaction-icon">
                  <Receipt size={20} />
                </div>

                <div>
                  <strong>
                    {expense.description ?? "Expense"}
                  </strong>

                  <small>
                    {expense.categoryName ?? "Uncategorized"}
                  </small>
                </div>
              </div>

              <span className="transaction-date">
                {new Date(expense.date).toLocaleDateString(
                  "en-GB",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                  }
                )}
              </span>

              <strong className="transaction-amount">
                -{formatCurrency(expense.amount)}
              </strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}