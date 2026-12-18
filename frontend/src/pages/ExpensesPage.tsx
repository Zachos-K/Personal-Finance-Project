import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { deleteExpense, getCategories, getExpenses } from "../api/expenseService";
import type { CategoryResponse, ExpenseResponse, PagedExpenseResponse } from "../types/expense";
import AddExpenseModal from "../components/AddExpenseModal";
import { formatCurrency } from "../utils/formatCurrency";
import "../styles/expenses.css";

const defaults = { search: "", category: "", month: "", sort: "date-desc", size: 10, page: 1 };

export default function ExpensesPage({ token }: { token: string }) {
  const [filters, setFilters] = useState(defaults);
  const [categories, setCategories] = useState<CategoryResponse[] | null>([]);
  const [editor, setEditor] = useState<ExpenseResponse | "new" | null>(null);
  const [revision, setRevision] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{
    filters: typeof defaults;
    revision: number;
    data: PagedExpenseResponse | null;
  }>();
  const current = result?.filters === filters && result.revision === revision ? result : null;
  const data = current?.data;
  const items = data?.items ?? [];
  const now = new Date();
  const [year, month] = filters.month.split("-").map(Number);

  function change(values: Partial<typeof defaults>) {
    setFilters(previous => ({ ...previous, ...values, page: 1 }));
    setMessage("");
  }

  useEffect(() => {
    const controller = new AbortController();
    getCategories(token, controller.signal)
      .then(items => { if (!controller.signal.aborted) setCategories(items); })
      .catch(() => { if (!controller.signal.aborted) setCategories(null); });
    return () => controller.abort();
  }, [token, revision]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await getExpenses({
          Search: filters.search.trim() || undefined,
          CategoryId: filters.category || undefined,
          Year: year || undefined,
          Month: month || undefined,
          SortBy: filters.sort.startsWith("amount") ? "amount" : "date",
          SortDirection: filters.sort.endsWith("asc") ? "asc" : "desc",
          Page: filters.page,
          PageSize: filters.size,
        }, token, controller.signal);

        if (controller.signal.aborted) return;
        // Deleting the only item on the last page can remove that page.
        const last = Math.max(1, response.totalPages);
        if (filters.page > last) {
          setFilters(previous => previous === filters ? { ...previous, page: last } : previous);
          return;
        }
        setResult({ filters, revision, data: response });
      } catch {
        if (!controller.signal.aborted) setResult({ filters, revision, data: null });
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [filters, token, year, month, revision]);

  async function remove(item: ExpenseResponse) {
    if (!window.confirm(`Delete "${item.description}" (${formatCurrency(item.amount)})?`)) return;
    setDeleting(true);
    try {
      await deleteExpense(item.id, token);
      setMessage("Expense deleted.");
      setRevision(value => value + 1);
    } catch {
      setMessage("Could not delete this expense.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="ledger">
      <header className="dashboard-header">
        <div><h1>Expenses</h1><p>Browse and manage your transactions.</p></div>
        <button className="add-expense-button" onClick={() => setEditor("new")} disabled={deleting}>
          <Plus size={18} /> Add expense
        </button>
      </header>

      <div className="ledger-filters">
        <label>Description
          <input type="search" placeholder="Search expenses" maxLength={200}
            value={filters.search} onChange={e => change({ search: e.target.value })} />
        </label>
        <label>Category
          <select value={filters.category} onChange={e => change({ category: e.target.value })}>
            <option value="">All categories</option>
            {categories?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>Month
          <input type="month" placeholder="YYYY-MM" value={filters.month}
            onChange={e => change({ month: e.target.value })} />
        </label>
        <label>Sort by
          <select value={filters.sort} onChange={e => change({ sort: e.target.value })}>
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="amount-desc">Highest amount</option>
            <option value="amount-asc">Lowest amount</option>
          </select>
        </label>
        <label>Per page
          <select value={filters.size} onChange={e => change({ size: Number(e.target.value) })}>
            {[5, 10, 20, 50].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>
        <button className="ledger-btn" onClick={() => change(defaults)}>Reset</button>
      </div>
      {!categories && <p role="alert">Could not load categories. <button className="ledger-btn" onClick={() => setRevision(v => v + 1)}>Retry</button></p>}
      <p role="status">{message}</p>
      {!current ? <p>Loading expenses…</p> : !data ? (
        <p role="alert">Could not load expenses. <button className="ledger-btn" onClick={() => setRevision(v => v + 1)}>Retry</button></p>
      ) : !items.length ? <p>No matching expenses.</p> : (
        <>
          <div className="ledger-list">
            {items.map(item => (
              <article key={item.id}>
                <div><strong>{item.description}</strong><small>{item.categoryName}</small></div>
                <time>{item.date.slice(0, 10)}</time>
                <strong>{formatCurrency(item.amount)}</strong>
                <div>
                  <button className="ledger-btn" disabled={deleting} onClick={() => setEditor(item)}>Edit</button>
                  <button className="ledger-btn remove" disabled={deleting} onClick={() => remove(item)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
          <footer>
            <span>{data.totalItems} results · Page {filters.page} of {data.totalPages}</span>
            <button className="ledger-btn" disabled={filters.page <= 1}
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</button>
            <button className="ledger-btn" disabled={filters.page >= data.totalPages}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</button>
          </footer>
        </>
      )}
      {editor && (
        <AddExpenseModal token={token} year={year || now.getFullYear()} month={month || now.getMonth() + 1}
          expense={editor === "new" ? undefined : editor}
          onClose={() => setEditor(null)}
          onSuccess={() => {
            setEditor(null);
            setMessage("Expense saved. Current filters still apply.");
            setRevision(v => v + 1);
          }}
        />
      )}
    </section>
  );
}
