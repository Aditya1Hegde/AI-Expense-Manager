import express from "express";
import cors from "cors";
import { parseExpense } from "./parseExpense.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.post("/api/parse", async (req, res) => {
  try {
    res.json(await parseExpense(req.body.text));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not read that expense." });
  }
});

app.listen(3001, () => console.log("Server on http://localhost:3001"));