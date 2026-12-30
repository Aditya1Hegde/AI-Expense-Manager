import express from "express";
import cors from "cors";
import { parseExpense } from "./parseExpense.js";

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
    console.error(err);
    const message = err.status === 422 ? err.message : "Could not read that expense. Try again.";
    res.status(err.status === 422 ? 422 : 500).json({ error: message });
  }
});

app.listen(3001, () => console.log("Server on http://localhost:3001"));