# 💸 Expense Tracker with Analytics

A cloud-based full-stack web app to record daily expenses and understand spending through charts and summaries.

**🔗 Live demo:** https://expense-tracker-nivedha.onrender.com

**Demo login:** `demo@example.com` / `Demo@12345`

> The app runs on a free plan and sleeps when idle. The first load can take 30-60 seconds to wake up.

## Screenshots

| Login | Dashboard |
|---|---|
| ![Login](screenshots/login.png) | ![Dashboard](screenshots/dashboard.png) |

![Mobile view](screenshots/mobile.png)

## Features

- Secure signup and login with JWT tokens and bcrypt password hashing
- Add, edit and delete expenses (amount, category, date, note)
- Each user sees only their own data
- Dashboard cards: total spent, number of expenses, average expense, top category
- Charts: spending by category (doughnut) and by month (bar)
- Filter expenses and analytics by category and date range through the API
- Input validation (positive amounts, fixed category list, valid dates)
- Responsive layout that works on phones

## Tech stack

| Part | Technology |
|---|---|
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL (Neon, cloud) |
| Frontend | HTML, CSS, JavaScript, Chart.js |
| Auth | JWT (PyJWT), bcrypt |
| Hosting | Render |

## How it works

Browser (HTML/JS) → FastAPI REST API → PostgreSQL on Neon

The browser sends the login token with every request. The API checks the token, then reads or writes only that user's rows. Totals for the charts are calculated in the database with SQL `GROUP BY` and `SUM`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/signup` | Create an account |
| POST | `/login` | Log in and get a token |
| GET | `/me` | Current user details |
| POST | `/expenses` | Add an expense |
| GET | `/expenses` | List expenses (filter by category and dates) |
| PUT | `/expenses/{id}` | Edit an expense |
| DELETE | `/expenses/{id}` | Delete an expense |
| GET | `/analytics/category` | Total per category |
| GET | `/analytics/monthly` | Total per month |
| GET | `/analytics/summary` | Total, count, average, top category, biggest expense |

Interactive API docs are available at `/docs`.

## Run locally

```bash
git clone https://github.com/nivedha-0211/expense-tracker.git
cd expense-tracker
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the main folder:

```
DATABASE_URL=your-postgresql-connection-string
SECRET_KEY=a-long-random-text
```

Start the app:

```bash
uvicorn app.main:app --reload
```

Then open http://127.0.0.1:8000

## Project structure

```
app/
  main.py          # app setup, routes, static pages
  database.py      # database connection
  models.py        # tables: users, expenses
  schemas.py       # validation rules
  auth.py          # password hashing, JWT
  routes/          # users, expenses, analytics
static/            # HTML, CSS, JavaScript
```

## What I learned

- Building a REST API with authentication and per-user data access
- Designing database tables and using SQL aggregation for analytics
- Connecting a frontend to an API with `fetch`
- Deploying a full-stack app with a cloud database and environment variables

## Future improvements

- Monthly budget limits with alerts
- Export expenses to CSV
- Password reset
- Dark mode

## Author

**Nivedha M** - B.Tech Information Technology, Anna University
GitHub: [nivedha-0211](https://github.com/nivedha-0211)