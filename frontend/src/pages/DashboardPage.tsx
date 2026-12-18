import BudgetEditor from "../components/BudgetEditor";
import { useEffect, useState } from "react";

import MonthlyExpensesChart from "../components/MonthlyExpensesChart";

import CategoryChart from "../components/CategoryChart";

import RecentTransactions from "../components/RecentTransactions";

import AddExpenseModal from "../components/AddExpenseModal";

import { Plus } from "lucide-react";

import {
  Wallet,
  Receipt,
  PiggyBank,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

import axios from "axios";

import { getMonthlySummary } from "../api/analyticsService";

import { formatCurrency } from "../utils/formatCurrency";

import type {
  MonthlySummaryResponse,
} from "../types/analytics";

import type { AuthResponse } from "../types/auth";

import "../styles/dashboard.css";

interface DashboardProps {
  user: AuthResponse;
}

export default function DashboardPage({
  user,
}: DashboardProps) {
  const [selectedDate, setSelectedDate] =
    useState(() => new Date());

  const [summary, setSummary] =
    useState<MonthlySummaryResponse | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  const [showExpenseModal, setShowExpenseModal] =
  useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth() + 1;

  useEffect(() => {
    const controller = new AbortController();

    async function loadSummary() {
      try {
        const data = await getMonthlySummary(
          year,
          month,
          user.token,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setSummary(data);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401
        ) {
          setError("Your session has expired. Please sign in again.");
        } else {
          setError("Unable to load your financial data.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadSummary();

    return () => controller.abort();
  }, [year, month, user.token, refreshKey]);

  function changeMonth(direction: number) {
    setLoading(true);
    setError("");
    setSummary(null);

    setSelectedDate((previous) =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      )
    );
  }

  const monthLabel = selectedDate.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  const percentage = summary?.budgetUsedPercentage;

  function handleExpenseCreated(date: string) {
  const [expenseYear, expenseMonth] =
    date.split("-").map(Number);

  setShowExpenseModal(false);

  setSelectedDate(
    new Date(expenseYear, expenseMonth - 1, 1)
  );

  setLoading(true);
  setError("");
  setSummary(null);

  setRefreshKey((previous) => previous + 1);
  }

  return (
    <>
        <header className="dashboard-header">
          <div>
            <h1>Overview</h1>

            <p>Your monthly financial summary.</p>
          </div>

          <div className="month-selector">
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={19} />
            </button>

            <CalendarDays size={18} />

            <span>{monthLabel}</span>

            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </header>

        <div className="dashboard-actions">
          <button
            className="add-expense-button"
            onClick={() => setShowExpenseModal(true)}
          >
            <Plus size={19} />
            Add expense
          </button>
        </div>

        {showExpenseModal && (
          <AddExpenseModal
            token={user.token}
            year={year}
            month={month}
            onClose={() => setShowExpenseModal(false)}
            onSuccess={handleExpenseCreated}
          />
        )}

        {loading && (
          <p role="status">Loading your financial data...</p>
        )}

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {summary && !loading && !error && (
          <>
            <section className="financial-cards">
              <article className="financial-card">
                <div className="card-icon green">
                  <Wallet size={23} />
                </div>

                <p>Monthly budget</p>

                <h2>
                  {summary.budgetAmount === null
                    ? "Not set"
                    : formatCurrency(summary.budgetAmount)}
                </h2>
              </article>

              <article className="financial-card">
                <div className="card-icon orange">
                  <CreditCard size={23} />
                </div>

                <p>Total expenses</p>

                <h2>
                  {formatCurrency(summary.totalSpent)}
                </h2>
              </article>

              <article className="financial-card">
                <div className="card-icon blue">
                  <PiggyBank size={23} />
                </div>

                <p>Remaining budget</p>

                <h2
                  className={
                    (summary.remainingBudget ?? 0) < 0
                      ? "negative"
                      : ""
                  }
                >
                  {summary.remainingBudget === null
                    ? "Not set"
                    : formatCurrency(summary.remainingBudget)}
                </h2>
              </article>

              <article className="financial-card">
                <div className="card-icon purple">
                  <Receipt size={23} />
                </div>

                <p>Transactions</p>

                <h2>{summary.expenseCount}</h2>
              </article>
            </section>

            <section className="dashboard-panel" id="budget">
              <div className="panel-heading">
                <h2>Budget usage</h2>

                <div className="budget-tools">
                  <strong>
                    {percentage == null ? "Not set" : `${percentage.toFixed(2)}%`}
                  </strong>
                  <BudgetEditor
                    year={year}
                    month={month}
                    token={user.token}
                    amount={summary.budgetAmount}
                    spent={summary.totalSpent}
                    onSaved={() => {
                      setError("");
                      setLoading(true);
                      setSummary(null);
                      setRefreshKey((previous) => previous + 1);
                    }}
                  />
                </div>
              </div>

              {percentage != null ? (
                <>
                  <div className="budget-track">
                    <div
                      className={`budget-fill ${
                        percentage > 100 ? "exceeded" : ""
                      }`}
                      style={{
                        width: `${Math.min(
                          Math.max(percentage, 0),
                          100
                        )}%`,
                      }}
                    />
                  </div>

                  <p className="budget-description">
                    {percentage > 100
                      ? "You have exceeded your monthly budget."
                      : "Your spending is within your monthly budget."}
                  </p>
                </>
              ) : (
                <p className="budget-description">
                  No budget has been set for this month.
                </p>
              )}
            </section>

                        <div className="charts-grid">
              <MonthlyExpensesChart
                key={`monthly-${year}-${month}-${refreshKey}`}
                year={year}
                month={month}
                token={user.token}
                currentTotal={summary.totalSpent}
              />

              <CategoryChart
                categories={summary.spendingByCategory ?? []}
              />
            </div>

            <RecentTransactions
              key={`transactions-${year}-${month}-${refreshKey}`}
              year={year}
              month={month}
              token={user.token}
            />
          </>
        )}
    </>
  );
}
