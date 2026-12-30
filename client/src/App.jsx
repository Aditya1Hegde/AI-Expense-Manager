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

async function postJSON(path, body) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Check that it is running.");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

const rupees = (n) => "₹" + n.toLocaleString("en-IN");

export default function App() {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const [expenses, setExpenses] = useState(loadExpenses);
  const [budget, setBudget] = useState(() => localStorage.getItem("budget") ?? "");
  const [insights, setInsights] = useState(null);
  const [reading, setReading] = useState(false);
  const [advising, setAdvising] = useState(false);
  const [insightError, setInsightError] = useState("");

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("budget", budget);
  }, [budget]);

  async function readExpense() {
    setError("");
    setDraft(null);
    setReading(true);
    try {
      setDraft(await postJSON("/api/parse", { text }));
    } catch (err) {
      setError(err.message);
    } finally {
      setReading(false);
    }
  }

  async function fetchInsights() {
    setInsightError("");
    setInsights(null);
    setAdvising(true);
    const key = JSON.stringify([expenses, budget]);
    try {
      const data = await postJSON("/api/insights", { expenses, budget });
      setInsights({ ...data, key });
    } catch (err) {
      setInsightError(err.message);
    } finally {
      setAdvising(false);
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

  const month = new Date().toLocaleDateString("en-CA").slice(0, 7);
  const totals = {};
  let total = 0;
  for (const x of expenses) {
    if (!x.date.startsWith(month)) continue;
    totals[x.category] = (totals[x.category] ?? 0) + x.amount;
    total += x.amount;
  }
  const left = Number(budget) - total;

  return (
    <main>
      <h1>AI Expense Manager</h1>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. paid 450 for uber yesterday"
        maxLength={300}
      />
      <button onClick={readExpense} disabled={reading}>
        {reading ? "Reading..." : "Read expense"}
      </button>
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

      <h2>This month</h2>
      <label>Monthly budget (optional)
        <input type="number" min="0" value={budget}
          onChange={(e) => setBudget(e.target.value)} />
      </label>
      <p>Spent: {rupees(total)}</p>
      {Number(budget) > 0 && (
        <p>{left >= 0 ? `Left: ${rupees(left)}` : `Over budget by ${rupees(-left)}`}</p>
      )}
      <ul>
        {Object.entries(totals).map(([category, sum]) => (
          <li key={category}>{category}: {rupees(sum)}</li>
        ))}
      </ul>

      <button onClick={fetchInsights} disabled={advising}>
        {advising ? "Thinking..." : "Get AI insights"}
      </button>
      {insightError && <p role="alert">{insightError}</p>}
      {insights?.key === JSON.stringify([expenses, budget]) && (
        <section>
          <p>{insights.summary}</p>
          <ul>
            {insights.tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </section>
      )}

      <h2>Your expenses</h2>
      {expenses.length === 0 && <p>No expenses saved yet.</p>}
      <ul>
        {expenses.map((x) => (
          <li key={x.id}>
            {x.date} · {x.category} · {x.description} · {rupees(x.amount)}
            <button onClick={() => setDraft(x)}>Edit</button>
            <button onClick={() => deleteExpense(x.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}