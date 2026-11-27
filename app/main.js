// HomeLedger app shell — hash routing, state, and every control that changes it.
// State lives in localStorage under one key; Reset restores the seed data.
import { BUDGETS, TRANSACTIONS, BILLS, GOALS } from "./data.js";
import { viewDashboard, viewTransactions, viewBudgets, viewGoals, viewBills, viewReports, viewPlan } from "./views.js";

const KEY = "homeledger-v1";
const app = document.getElementById("app");

function seed() {
  return {
    transactions: structuredClone(TRANSACTIONS),
    budgets: structuredClone(BUDGETS),
    bills: structuredClone(BILLS),
    goals: structuredClone(GOALS),
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

let state = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const filter = { cat: "all", q: "" };

const ROUTES = {
  "/": viewDashboard,
  "/transactions": (s) => viewTransactions(s, filter),
  "/budgets": viewBudgets,
  "/plan": viewPlan,
  "/goals": viewGoals,
  "/bills": viewBills,
  "/reports": viewReports,
};

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const path = hash.split("?")[0];
  const view = ROUTES[path] || viewDashboard;
  app.innerHTML = view(state);
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const target = a.getAttribute("href").replace(/^#/, "") || "/";
    a.classList.toggle("active", target === path || (target === "/" && path === "/"));
  });
  window.scrollTo(0, 0);
}

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

// One delegated listener covers every button and form the views render.
app.addEventListener("click", (event) => {
  const del = event.target.closest("[data-del]");
  if (del) {
    state.transactions = state.transactions.filter((t) => t.id !== del.dataset.del);
    save(); route(); return;
  }
  const cat = event.target.closest("[data-cat]");
  if (cat) {
    filter.cat = cat.dataset.cat;
    route();
    const search = document.getElementById("txSearch");
    if (search) { search.focus(); search.setSelectionRange(search.value.length, search.value.length); }
    return;
  }
  const pay = event.target.closest("[data-pay]");
  if (pay) {
    const bill = state.bills.find((b) => b.id === pay.dataset.pay);
    if (bill) { bill.paid = true; save(); route(); }
    return;
  }
  const goal = event.target.closest("[data-goal]");
  if (goal) {
    const g = state.goals.find((x) => x.id === goal.dataset.goal);
    if (g) {
      g.saved = Math.min(g.target, g.saved + Number(goal.dataset.amt));
      save(); route();
    }
  }
});

app.addEventListener("input", (event) => {
  if (event.target.id === "txSearch") {
    filter.q = event.target.value;
    const pos = event.target.selectionStart;
    route();
    const search = document.getElementById("txSearch");
    if (search) { search.focus(); search.setSelectionRange(pos, pos); }
    return;
  }
  if (event.target.matches("[data-plan]")) {
    // Live plan split: amounts, map and total follow the sliders as you drag.
    const plan = {};
    document.querySelectorAll("[data-plan]").forEach((s) => { plan[s.dataset.plan] = Number(s.value); });
    try { localStorage.setItem("homeledger-plan", JSON.stringify(plan)); } catch { /* private mode */ }
    const income = 7850;
    let total = 0;
    document.querySelectorAll("[data-plan]").forEach((s) => {
      const pct = Number(s.value);
      total += pct;
      const amt = document.querySelector(`[data-amt="${s.dataset.plan}"]`);
      const pctEl = document.querySelector(`[data-pct="${s.dataset.plan}"]`);
      const mapEl = document.querySelector(`[data-map="${s.dataset.plan}"]`);
      if (amt) amt.textContent = "$" + Math.round((income * pct) / 100).toLocaleString("en-US");
      if (pctEl) pctEl.textContent = pct + "%";
      if (mapEl) mapEl.textContent = "$" + Math.round((income * pct) / 100).toLocaleString("en-US");
    });
    const totalEl = document.getElementById("planTotal");
    if (totalEl) {
      totalEl.textContent = total === 100 ? "Adds to 100% — every dollar has a job" : `Adds to ${total}% — aim for 100%`;
      totalEl.className = total === 100 ? "pill" : "pill amber";
    }
  }
});

app.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === "addTx") {
    const data = new FormData(form);
    state.transactions.unshift({
      id: uid("t"),
      date: String(data.get("date") || "2026-11-27"),
      desc: String(data.get("desc") || "").trim() || "New purchase",
      category: String(data.get("category") || "other"),
      amount: Math.round(Number(data.get("amount")) * 100) / 100,
    });
    save(); filter.cat = "all"; filter.q = "";
    location.hash = "#/transactions"; route(); return;
  }
  if (form.id === "addGoal") {
    const data = new FormData(form);
    state.goals.push({
      id: uid("g"),
      name: String(data.get("name") || "").trim(),
      detail: String(data.get("detail") || "").trim() || "Saving towards something good",
      target: Number(data.get("target")),
      saved: 0,
      icon: "✦",
    });
    save(); route(); return;
  }
  const budgetId = form.dataset.budget;
  if (budgetId) {
    const data = new FormData(form);
    const row = state.budgets.find((b) => b.category === budgetId);
    if (row) { row.limit = Math.max(0, Number(data.get("limit")) || 0); save(); route(); }
  }
});

document.getElementById("resetBtn").addEventListener("click", () => {
  state = seed();
  save();
  filter.cat = "all"; filter.q = "";
  route();
});

document.getElementById("monthSelect").addEventListener("change", (event) => {
  // The sample household is November 2026; other months are a peek at the same
  // month's shape, so the page never goes empty. The selector stays honest:
  // it always shows which month you asked for.
  const label = event.target.selectedOptions[0].textContent;
  const head = document.querySelector(".page-head h1");
  if (head && !head.dataset.original) head.dataset.original = head.textContent;
  route();
  const note = document.querySelector(".page-head p");
  if (note && event.target.value !== "2026-11") {
    note.insertAdjacentHTML("beforeend", ` <b>Showing November 2026 sample data — the ${label} books are not in this demo.</b>`);
  }
});

window.addEventListener("hashchange", route);
route();
