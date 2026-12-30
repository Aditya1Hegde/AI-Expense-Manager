# Test results

Tested on 30 December 2026.

## Expense parsing

| # | Input | Output | Result |
|---|---|---|---|
| 1 | paid 450 for uber to the airport yesterday | ₹450, Travel, 2026-12-29, "Uber to the airport" | Pass |
| 2 | lunch 120 | ₹120, Food, 2026-12-30, "lunch" | Pass |
| 3 | electricity bill 1,850 on 5 December | ₹1,850, Bills, 2026-12-05, "Electricity bill" | Pass |
| 4 | bought a book | Error: "Please include an amount greater than 0." | Pass |
| 5 | aaj auto ke 80 rupaye diye | ₹80, Travel, 2026-12-30, "Auto fare" | Pass |

## Spending insights

Budget ₹2,000, spent ₹2,500.

Summary: "You spent a total of 2500 rupees this month against a budget of 2000 rupees. You are over budget by 500 rupees."

Tips:
1. Reduce spending on Bills which is your highest expense at 1850 rupees.
2. Limit your Travel expenses of 530 rupees by using public transport.
3. Cut back on Food costs which currently stand at 120 rupees.

The figures match the app's totals.

## Observation
The third tip is not very useful, since Food was the smallest expense.