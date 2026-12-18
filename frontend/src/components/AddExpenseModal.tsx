import { useEffect, useRef, useState } from "react";

import type { FormEvent } from "react";

import { X } from "lucide-react";

import {
  updateExpense,
  createExpense,
  getCategories,
} from "../api/expenseService";

import type {
  ExpenseResponse,
  CategoryResponse,
} from "../types/expense";

interface AddExpenseModalProps {
  expense?: ExpenseResponse;
  token: string;
  year: number;
  month: number;
  onClose: () => void;
  onSuccess: (date: string) => void;
}

export default function AddExpenseModal({
  expense,
  token,
  year,
  month,
  onClose,
  onSuccess,
}: AddExpenseModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [categories, setCategories] =
    useState<CategoryResponse[]>([]);

  const [categoryId, setCategoryId] = useState(expense?.categoryId?.toString() ?? "");
  const [description, setDescription] = useState(expense?.description?.toString() ?? "");
  const [amount, setAmount] = useState(expense?.amount?.toString() ?? "");

  const [date, setDate] = useState(() => {
    if (expense) return expense.date.slice(0, 10);
    const today = new Date();

    const day =
      today.getFullYear() === year &&
      today.getMonth() + 1 === month
        ? today.getDate()
        : 1;

    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    const controller = new AbortController();

    dialog?.showModal();

    getCategories(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCategories(data);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Unable to load categories.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
      dialog?.close();
    };
  }, [token]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) return;

    if (!description.trim() || !categoryId) {
      setError("Please complete all fields.");
      return;
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const request = {
        categoryId,
        description: description.trim(),
        amount: Number(amount),
        date: expense && expense.date.slice(0, 10) === date
          ? expense.date
          : `${date}T00:00:00.000Z`,
      };

      if (expense) await updateExpense(expense.id, request, token);
      else await createExpense(request, token);

      onSuccess(date);
    } catch {
      setError("Unable to save expense. Check your details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="expense-modal"
      aria-labelledby="expense-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
    >
      <div className="panel-heading">
        <h2 id="expense-modal-title">{expense ? "Edit expense" : "Add expense"}</h2>

        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          disabled={saving}
          aria-label="Close"
        >
          <X size={22} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="description">Description</label>

          <input
            id="description"
            placeholder="e.g. Supermarket"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            maxLength={200}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount (€)</label>

          <input
            id="amount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(event) =>
              setAmount(event.target.value)
            }
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>

          <select
            id="category"
            value={categoryId}
            onChange={(event) =>
              setCategoryId(event.target.value)
            }
            disabled={loading}
            required
          >
            <option value="">
              {loading ? "Loading..." : "Select category"}
            </option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="expense-date">Date</label>

          <input
            id="expense-date"
            type="date"
            value={date}
            onChange={(event) =>
              setDate(event.target.value)
            }
            required
          />
        </div>

        {!loading && categories.length === 0 && !error && (
          <p>Create a category before adding an expense.</p>
        )}

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="primary-button"
          disabled={saving || loading || categories.length === 0}
        >
          {saving ? "Saving..." : "Save expense"}
        </button>
      </form>
    </dialog>
  );
}
