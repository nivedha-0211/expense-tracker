const token = localStorage.getItem("token");
if (!token) {
  window.location.href = "/";
}

const $ = (id) => document.getElementById(id);
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});
const COLORS = ["#4f46e5", "#06b6d4", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6"];

let editingId = null;
let categoryChart = null;
let monthlyChart = null;

// ---------- Helpers ----------

function logout() {
  localStorage.removeItem("token");
  window.location.href = "/";
}

function errorText(data) {
  if (data && typeof data.detail === "string") return data.detail;
  if (data && Array.isArray(data.detail)) return "Please check the values you entered.";
  return "Something went wrong. Please try again.";
}

function showMessage(text, isError = true) {
  const box = $("message");
  box.textContent = text;
  box.className = isError ? "message error" : "message success";
  box.hidden = false;
  setTimeout(() => (box.hidden = true), 3500);
}

function todayLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// Talks to your backend and always sends the login token.
async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    logout();
    throw new Error("Session expired. Please log in again.");
  }
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(errorText(data));
  return data;
}

function sendJson(path, method, body) {
  return api(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// ---------- Loading data ----------

async function loadUser() {
  const user = await api("/me");
  $("welcome").textContent = `Hello, ${user.name}`;
}

async function loadSummary() {
  const s = await api("/analytics/summary");
  $("total-spent").textContent = money.format(s.total_spent);
  $("expense-count").textContent = s.expense_count;
  $("average-expense").textContent = money.format(s.average_expense);
  $("top-category").textContent = s.top_category ? s.top_category : "-";
}

function monthLabel(value) {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1).toLocaleString("en-IN", { month: "short", year: "numeric" });
}

async function loadCharts() {
  const [byCategory, byMonth] = await Promise.all([
    api("/analytics/category"),
    api("/analytics/monthly"),
  ]);

  if (categoryChart) categoryChart.destroy();
  if (monthlyChart) monthlyChart.destroy();

  const noCategory = byCategory.length === 0;
  $("category-box").hidden = noCategory;
  $("category-empty").hidden = !noCategory;
  if (!noCategory) {
    categoryChart = new Chart($("category-chart"), {
      type: "doughnut",
      data: {
        labels: byCategory.map((r) => r.category),
        datasets: [{ data: byCategory.map((r) => r.total), backgroundColor: COLORS }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom" } },
      },
    });
  }

  const noMonth = byMonth.length === 0;
  $("monthly-box").hidden = noMonth;
  $("monthly-empty").hidden = !noMonth;
  if (!noMonth) {
    monthlyChart = new Chart($("monthly-chart"), {
      type: "bar",
      data: {
        labels: byMonth.map((r) => monthLabel(r.month)),
        datasets: [
          { label: "Total spent (₹)", data: byMonth.map((r) => r.total), backgroundColor: "#4f46e5" },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true } },
        plugins: { legend: { display: false } },
      },
    });
  }
}

function makeButton(label, className, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.textContent = label;
  btn.addEventListener("click", onClick);
  return btn;
}

function renderExpenses(list) {
  const body = $("expense-rows");
  body.replaceChildren();
  $("table-wrap").hidden = list.length === 0;
  $("no-expenses").hidden = list.length > 0;

  for (const e of list) {
    const tr = document.createElement("tr");
    const values = [e.date, e.category, e.note || "-", money.format(e.amount)];
    values.forEach((text, index) => {
      const td = document.createElement("td");
      td.textContent = text; // textContent keeps the page safe from injected code
      if (index === 3) td.className = "amount";
      tr.appendChild(td);
    });

    const actions = document.createElement("td");
    actions.className = "actions";
    actions.append(
      makeButton("Edit", "btn btn-small btn-outline", () => startEdit(e)),
      makeButton("Delete", "btn btn-small btn-danger", () => removeExpense(e.id))
    );
    tr.appendChild(actions);
    body.appendChild(tr);
  }
}

async function loadExpenses() {
  renderExpenses(await api("/expenses"));
}

async function refreshAll() {
  await Promise.all([loadSummary(), loadCharts(), loadExpenses()]);
}

// ---------- Add, edit, delete ----------

function resetForm() {
  editingId = null;
  $("expense-form").reset();
  $("date").value = todayLocal();
  $("form-title").textContent = "Add expense";
  $("save-btn").textContent = "Add expense";
  $("cancel-edit").hidden = true;
}

function startEdit(expense) {
  editingId = expense.id;
  $("amount").value = expense.amount;
  $("category").value = expense.category;
  $("date").value = expense.date;
  $("note").value = expense.note || "";
  $("form-title").textContent = "Edit expense";
  $("save-btn").textContent = "Update expense";
  $("cancel-edit").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function removeExpense(id) {
  if (!confirm("Delete this expense?")) return;
  try {
    await api(`/expenses/${id}`, { method: "DELETE" });
    if (editingId === id) resetForm();
    await refreshAll();
    showMessage("Expense deleted.", false);
  } catch (err) {
    showMessage(err.message);
  }
}

$("expense-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const body = {
    amount: parseFloat($("amount").value),
    category: $("category").value,
    date: $("date").value,
    note: $("note").value.trim() || null,
  };
  try {
    if (editingId) {
      await sendJson(`/expenses/${editingId}`, "PUT", body);
      showMessage("Expense updated.", false);
    } else {
      await sendJson("/expenses", "POST", body);
      showMessage("Expense added.", false);
    }
    resetForm();
    await refreshAll();
  } catch (err) {
    showMessage(err.message);
  }
});

$("cancel-edit").addEventListener("click", resetForm);
$("logout").addEventListener("click", logout);

// ---------- Start ----------

async function init() {
  resetForm();
  try {
    await loadUser();
    await refreshAll();
  } catch (err) {
    showMessage(err.message);
  }
}

init(); 