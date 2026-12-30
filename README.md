# AI Expense Manager

An expense tracker for students and working people. Type an expense in plain words and Google Gemini fills in the details for you to check.

## What works
- Turns a note such as "paid 450 for uber yesterday" into amount, category, date and description
- Add, edit and delete expenses, saved in the browser
- Monthly totals by category, with an optional budget
- AI spending summary and saving tips
- Loading indicators and error messages

## Tech stack
- Frontend: React with Vite
- Backend: Node.js and Express
- AI: Google Gemini API (`@google/genai`), model `gemini-3.5-flash-lite` by default

## How to run
You need Node.js and a Gemini API key from Google AI Studio.

```bash
git clone https://github.com/Aditya1Hegde/AI-Expense-Manager.git
cd AI-Expense-Manager/server
npm install
```

Create `server/.env`:

```
GEMINI_API_KEY=your_key
```

Start the backend:

```bash
npm start
```

In a second terminal, from the project root:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Security
The API key stays on the backend in `server/.env`, which Git ignores. Gemini's free tier may use submitted text to improve Google's products, so do not enter private information.

## Testing
Five inputs were tested by hand. See [TESTING.md](TESTING.md).

## Limitations
- No user accounts, and data stays in one browser
- Runs locally and is not deployed
- Rupees only, and one expense per note
- Gemini can be busy or over its free limit, so a request may need retrying
- Some saving tips are generic
- No automated tests

## Next steps
- Database and login
- Deployment
- Spending history for earlier months
- Automatic retry when the AI is busy