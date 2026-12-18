import { useRef, useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import { Pencil } from "lucide-react";
import apiClient from "../api/apiClient";
import { formatCurrency } from "../utils/formatCurrency";
import "../styles/budgetEditor.css";

interface Props {
  year: number;
  month: number;
  token: string;
  amount: number | null;
  spent: number;
  onSaved: () => void;
}

export default function BudgetEditor({
  year, month, token, amount, spent, onSaved,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const title = amount == null ? "Set budget" : "Edit budget";
  const period = new Date(year, month - 1, 1).toLocaleDateString(
    "en-US", { month: "long", year: "numeric" }
  );
  const normalized = value.trim().replace(",", ".");
  const next = Number(normalized);
  const valid = /^\d{1,12}(\.\d{1,2})?$/.test(normalized) && next > 0;

  function open() {
    setValue(amount?.toFixed(2) ?? "");
    setError("");
    dialog.current?.showModal();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !valid) return;
    setSaving(true);
    setError("");
    const path = `/budgets/${year}/${month}`;
    const config = { headers: { Authorization: `Bearer ${token}` } };
    try {
      await apiClient.put(path, { amount: next }, config);
      dialog.current?.close();
      onSaved();
    } catch (reason) {
      const status = axios.isAxiosError(reason) ? reason.response?.status : null;
      setError(status === 401 ? "Session expired. Please sign in again."
        : status === 400 ? "Check the amount and try again."
        : "Could not confirm the update. Check your budget before retrying.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button type="button" className="budget-edit" onClick={open}>
        <Pencil size={16} /> {title}
      </button>
      <dialog ref={dialog} className="expense-modal budget-editor"
        aria-labelledby="budget-title"
        onCancel={(event) => { if (saving) event.preventDefault(); }}>
        <h2 id="budget-title">{title} · {period}</h2>
        <p>Already spent this month: {formatCurrency(spent)}</p>
        <form onSubmit={save}>
          <div className="form-group">
            <label htmlFor="budget-value">Monthly budget (€)</label>
            <input id="budget-value" inputMode="decimal" required
              placeholder="1000.00" value={value} disabled={saving}
              onChange={(event) => { setValue(event.target.value); setError(""); }}
              aria-describedby="budget-preview" />
          </div>
          <p id="budget-preview" aria-live="polite">
            {valid ? (next < spent
              ? "Over budget by " + formatCurrency(spent - next)
              : "Remaining: " + formatCurrency(next - spent))
              : "Enter a positive amount with up to two decimal places."}
          </p>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button type="submit" className="primary-button"
            disabled={saving || !valid || next === amount}>
            {saving ? "Saving..." : "Save budget"}
          </button>
          <button type="button" className="budget-edit" disabled={saving}
            onClick={() => dialog.current?.close()}>Cancel</button>
        </form>
      </dialog>
    </>
  );
}
