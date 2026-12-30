import express from "express";
import cors from "cors";
import { parseExpense } from "./parseExpense.js";
import { getInsights } from "./insights.js";

function sendError(res, err, fallback) {
  console.error(err);
  if (err.status === 422) return res.status(422).json({ error: err.message });
  if (err.status === 503 || err.status === 429) {
    return res.status(err.status).json({ error: "The AI is busy or over its limit. Try again shortly." });
  }
  res.status(500).json({ error: fallback });
}

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.post("/api/parse", async (req, res) => {
  const text = req.body?.text;
  if (typeof text !== "string" || !text.trim() || text.length > 300) {
    return res.status(400).json({ error: "Enter an expense of up to 300 characters." });
  }
  try {
    res.json(await parseExpense(text.trim()));
  } catch (err) {
    sendError(res, err, "Could not read that expense. Try again.");
  }
});

app.post("/api/insights", async (req, res) => {
  const { expenses, budget } = req.body ?? {};
  if (!Array.isArray(expenses) || expenses.length > 500) {
    return res.status(400).json({ error: "Send a list of up to 500 expenses." });
  }
  try {
    res.json(await getInsights(expenses, budget));
  } catch (err) {
    sendError(res, err, "Could not get insights. Try again.");
  }
});

app.listen(3001, () => console.log("Server on http://localhost:3001"));