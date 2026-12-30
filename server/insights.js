import { ai, MODEL } from "./gemini.js";

const schema = {
  type: "object",
  properties: {
    summary: { type: "string" },
    tips: { type: "array", items: { type: "string" } },
  },
  required: ["summary", "tips"],
};

const CATEGORIES = ["Food", "Travel", "Rent", "Bills", "Shopping",
  "Education", "Health", "Entertainment", "Other"];

export async function getInsights(expenses, budget) {
  const month = new Date().toLocaleDateString("en-CA").slice(0, 7);
  const totals = {};
  let total = 0;
  for (const x of expenses) {
    const amount = Number(x?.amount);
    if (!String(x?.date).startsWith(month) || !(amount > 0)) continue;
    const category = CATEGORIES.includes(x.category) ? x.category : "Other";
    totals[category] = (totals[category] ?? 0) + amount;
    total += amount;
  }
  if (total === 0) {
    const err = new Error("Add an expense for this month first.");
    err.status = 422;
    throw err;
  }

  const limit = Number(budget) > 0 ? Number(budget) : null;
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: JSON.stringify({
      totals,
      total,
      budget: limit,
      leftToSpend: limit && limit >= total ? limit - total : null,
      overBudgetBy: limit && total > limit ? total - limit : null,
    }),
    config: {
      systemInstruction: `You help students and working people in India understand their spending this month.
Use only the numbers given, in rupees. Do not calculate new figures or invent any.
If overBudgetBy has a value, say the user is over budget by that amount. Never show negative numbers. A null value means it does not apply.
summary: 2 short sentences. tips: exactly 3 short, practical saving tips. No investment advice.`,
      responseMimeType: "application/json",
      responseJsonSchema: schema,
    },
  });

  return JSON.parse(response.text);
}