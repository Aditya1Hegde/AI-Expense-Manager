import { useState, useEffect } from "react";

const API = "http://localhost:3001";
const KEY = "expenses";
const CATEGORIES = ["Food", "Travel", "Rent", "Bills", "Shopping",
  "Education", "Health", "Entertainment", "Other"];

function loadExpenses() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const [expenses, setExpenses] = useState(loadExpenses);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(expenses));
  }, [expenses]);

  async function readExpense() {
    setError("");
    setDraft(null);
    try {
      const res = await fetch(`${API}/api/parse`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDraft(data);
    } catch (err) {
      setError(err.message);
    }
  }

  function saveExpense() {
    const amount = Number(draft.amount);
    if (!(amount > 0) || !draft.date) {
      setError("Enter an amount above 0 and a date.");
      return;
    }
    const item = { ...draft, amount, id: draft.id ?? Date.now() };
setExpenses(draft.id
  ? expenses.map((x) => (x.id === draft.id ? item : x))
  : [item, ...expenses]);
    setDraft(null);
    setText("");
    setError("");
  }

function deleteExpense(id) {
  if (!window.confirm("Delete this expense?")) return;
  setExpenses(expenses.filter((x) => x.id !== id));
  if (draft?.id === id) setDraft(null);
}

  const change = (e) => setDraft({ ...draft, [e.target.name]: e.target.value });

  return (
    <main>
      <h1>AI Expense Manager</h1>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. paid 450 for uber yesterday"
        maxLength={300}
      />
      <button onClick={readExpense}>Read expense</button>
      {error && <p role="alert">{error}</p>}

      {draft && (
        <section>
          <h2>Check the details</h2>
          <label>Amount (₹)
            <input name="amount" type="number" value={draft.amount} onChange={change} />
          </label>
          <label>Category
            <select name="category" value={draft.category} onChange={change}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Date
            <input name="date" type="date" value={draft.date} onChange={change} />
          </label>
          <label>Description
            <input name="description" value={draft.description} onChange={change} />
          </label>
          <button onClick={saveExpense}>Save expense</button>
        </section>
      )}

      <h2>Your expenses</h2>
      {expenses.length === 0 && <p>No expenses saved yet.</p>}
      <ul>
        {expenses.map((x) => (
          <li key={x.id}>
  {x.date} · {x.category} · {x.description} · ₹{x.amount}
  <button onClick={() => setDraft(x)}>Edit</button>
  <button onClick={() => deleteExpense(x.id)}>Delete</button>
</li>
        ))}
      </ul>
    </main>
  );
}