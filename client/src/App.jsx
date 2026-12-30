import { useState } from "react";

const API = "http://localhost:3001";
const CATEGORIES = ["Food", "Travel", "Rent", "Bills", "Shopping",
  "Education", "Health", "Entertainment", "Other"];

export default function App() {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");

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
        </section>
      )}
    </main>
  );
}