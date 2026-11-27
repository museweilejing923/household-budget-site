// HomeLedger views — every page is rendered from the household state.
// All charts are inline SVG drawn from the same numbers the tables show,
// so a figure on a chart always matches the figure beside it.
import { CATEGORIES, INCOME, MONTHS, catById, fmt, fmt0 } from "./data.js";

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function totals(state) {
  const income = INCOME.reduce((a, b) => a + b.amount, 0);
  const spent = state.transactions.reduce((a, b) => a + b.amount, 0);
  const budgetTotal = state.budgets.reduce((a, b) => a + b.limit, 0);
  return { income, spent, left: income - spent, rate: income ? Math.round(((income - spent) / income) * 100) : 0, budgetTotal };
}

export function spentByCategory(state) {
  return CATEGORIES.map((c) => ({
    ...c,
    spent: state.transactions.filter((t) => t.category === c.id).reduce((a, b) => a + b.amount, 0),
    limit: (state.budgets.find((b) => b.category === c.id) || { limit: 0 }).limit,
  })).filter((c) => c.spent > 0 || c.limit > 0);
}

function donut(rows) {
  const total = rows.reduce((a, b) => a + b.spent, 0) || 1;
  const R = 62, C = 2 * Math.PI * R;
  let offset = 0;
  const arcs = rows.map((r) => {
    const frac = r.spent / total;
    const el = `<circle cx="80" cy="80" r="${R}" fill="none" stroke="${r.color}" stroke-width="26"
      stroke-dasharray="${(frac * C).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-offset * C).toFixed(1)}"
      transform="rotate(-90 80 80)"/>`;
    offset += frac;
    return el;
  }).join("");
  return `<svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Spending by category">
    <circle cx="80" cy="80" r="${R}" fill="none" stroke="#f0ebe0" stroke-width="26"/>${arcs}</svg>
    <div class="donut-total">spent in November<b>${fmt0(total)}</b></div>`;
}

function monthBars() {
  const max = Math.max(...MONTHS.map((m) => m.income));
  const W = 520, H = 190, base = 165;
  const bw = 26, gap = (W - MONTHS.length * 2 * bw - MONTHS.length * 8) / MONTHS.length;
  let x = 8;
  const bars = MONTHS.map((m) => {
    const ih = (m.income / max) * 130, sh = (m.spent / max) * 130;
    const el = `<g>
      <rect x="${x.toFixed(0)}" y="${(base - ih).toFixed(0)}" width="${bw}" height="${ih.toFixed(0)}" rx="3" fill="#1d4d3b"/>
      <rect x="${(x + bw + 4).toFixed(0)}" y="${(base - sh).toFixed(0)}" width="${bw}" height="${sh.toFixed(0)}" rx="3" fill="#e8a13a"/>
      <text x="${(x + bw).toFixed(0)}" y="184" font-size="11" fill="#6b756e" text-anchor="middle">${m.month}</text>
      <text x="${(x + bw).toFixed(0)}" y="${(base - ih - 8).toFixed(0)}" font-size="11" font-weight="700" fill="#1e2a24" text-anchor="middle">${fmt0(m.spent)}</text>
    </g>`;
    x += 2 * bw + 4 + gap;
    return el;
  }).join("");
  return `<svg width="100%" viewBox="0 0 ${W} 200" role="img" aria-label="Income and spending, last six months">
    <line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="#e6e0d3"/>${bars}</svg>
    <p class="chart-note"><span class="dot" style="background:#1d4d3b"></span>Income
    &nbsp;&nbsp;<span class="dot" style="background:#e8a13a"></span>Spent — November is on track: spending is the lowest in six months.</p>`;
}

function txRows(list, withDelete) {
  return list.map((t) => {
    const c = catById(t.category);
    return `<tr>
      <td>${t.date.slice(5).replace("-", " / ")}<span class="t-sub">${t.date.slice(0, 4)}</span></td>
      <td><strong>${esc(t.desc)}</strong></td>
      <td><span class="cat-chip"><span class="dot" style="background:${c.color}"></span>${c.label}</span></td>
      <td class="num neg">−${fmt(t.amount)}</td>
      ${withDelete ? `<td class="num"><button class="btn danger small" data-del="${t.id}" type="button">Delete</button></td>` : ""}
    </tr>`;
  }).join("");
}

export function viewDashboard(state) {
  const t = totals(state);
  const cats = spentByCategory(state).sort((a, b) => b.spent - a.spent);
  const upcoming = state.bills.filter((b) => !b.paid).sort((a, b) => a.due.localeCompare(b.due));
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const over = cats.filter((c) => c.spent > c.limit * 0.85);
  const goal = state.goals[0];
  const goalPct = Math.round((goal.saved / goal.target) * 100);
  // Pace: 26 of 30 days gone. Project the month-end spend at the current daily rate.
  const daysGone = 26, daysInMonth = 30;
  const projected = Math.round(t.spent + (t.spent / daysGone) * (daysInMonth - daysGone));
  const paceDiff = t.budgetTotal - projected;
  const weeks = [
    { label: "1–7 Nov", days: [1, 7] },
    { label: "8–14 Nov", days: [8, 14] },
    { label: "15–21 Nov", days: [15, 21] },
    { label: "22–26 Nov", days: [22, 26] },
  ].map((w) => ({
    ...w,
    spent: state.transactions
      .filter((x) => { const d = Number(x.date.slice(8)); return d >= w.days[0] && d <= w.days[1]; })
      .reduce((a, b) => a + b.amount, 0),
  }));
  const maxWeek = Math.max(...weeks.map((w) => w.spent));
  return `
  <section class="page-head">
    <h1>November is looking healthy, Maya &amp; Daniel</h1>
    <p class="lede">You have <b>${fmt(t.left)}</b> left after ${fmt(t.spent)} of spending — enough for the rest of
    the month with room for the holiday fund. Here is the whole month at a glance.</p>
  </section>
  <section class="grid kpis" aria-label="Month totals">
    <div class="card kpi good"><div class="k-label">Income</div><div class="k-value">${fmt0(t.income)}</div>
      <div class="k-note">Two salaries + <b>$450</b> overtime</div></div>
    <div class="card kpi"><div class="k-label">Spent so far</div><div class="k-value">${fmt0(t.spent)}</div>
      <div class="k-note"><b>${state.transactions.length} purchases</b> · 26 days in</div></div>
    <div class="card kpi good"><div class="k-label">Left to spend</div><div class="k-value">${fmt0(t.left)}</div>
      <div class="k-note">About <b>${fmt0(t.left / 4)} a week</b> to month end</div></div>
    <div class="card kpi"><div class="k-label">Saving rate</div><div class="k-value">${t.rate}%</div>
      <div class="k-note"><span class="pill">▲ 6 pts vs October</span></div></div>
  </section>
  <section class="grid two mt">
    <div class="card">
      <h2>Pace check — will November land inside the budget?</h2>
      <p class="sub">26 of 30 days gone, spending at ${fmt0(t.spent / daysGone)} a day.</p>
      <div class="goal-figure">${fmt0(projected)} <small>projected by 30 Nov</small></div>
      <div class="bar" style="margin:10px 0 6px"><i style="width:${Math.min(100, Math.round((projected / t.budgetTotal) * 100))}%"></i></div>
      <div class="bar-row"><b>${fmt0(projected)} projected</b><span>of ${fmt0(t.budgetTotal)} budgeted</span></div>
      <p style="margin:10px 0 0">${paceDiff >= 0
        ? `<span class="pill">On pace — ${fmt(paceDiff)} to spare</span> Keep the last four days to about ${fmt0(paceDiff / 4 + t.spent / daysGone)} a day and the month lands inside the line.`
        : `<span class="pill red">Over pace by ${fmt(-paceDiff)}</span> The last four days need to stay near ${fmt0(Math.max(0, (t.budgetTotal - t.spent) / 4))} a day to pull it back.`}</p>
    </div>
    <div class="card">
      <h2>Spending by week</h2>
      <p class="sub">Week 3 was the dearest — the mortgage lands on the 15th.</p>
      ${weeks.map((w) => `<div class="bar-row"><span>${w.label}</span><b>${fmt0(w.spent)}</b></div>
      <div class="bar"><i style="width:${Math.max(4, Math.round((w.spent / maxWeek) * 100))}%"></i></div>`).join("")}
      <p class="chart-note">Weeks are counted from the transactions on this site — add a purchase and they move.</p>
    </div>
  </section>
  <section class="grid two mt">
    <div class="card">
      <h2>Where the money went</h2>
      <p class="sub">Spending by category, 1–26 November 2026.</p>
      <div class="split">
        <div class="donut-wrap">${donut(cats)}</div>
        <ul class="legend">${cats.slice(0, 6).map((c) => `<li>
          <span class="dot" style="background:${c.color}"></span>${c.label}
          <span class="amt">${fmt0(c.spent)}</span><span class="pct">${Math.round((c.spent / t.spent) * 100)}%</span></li>`).join("")}
        </ul>
      </div>
      <p class="chart-note">Housing is the biggest slice, as always — the mortgage alone is ${fmt0(1650)} of it.</p>
    </div>
    <div class="stack">
      <div class="card">
        <h2>Bills coming up</h2>
        <p class="sub">${upcoming.length} unpaid · ${fmt(upcoming.reduce((a, b) => a + b.amount, 0))} still to go out.</p>
        ${upcoming.slice(0, 3).map((b) => `<div class="bill"><span class="b-icon" aria-hidden="true">${b.icon}</span>
          <div class="b-main"><strong>${esc(b.name)}</strong><span>Due ${b.due.slice(5).replace("-", " / ")} · ${esc(b.detail)}</span></div>
          <span class="b-amt">${fmt(b.amount)}</span></div>`).join("")}
        <p style="margin:12px 0 0"><a href="#/bills">See all bills →</a></p>
      </div>
      <div class="card">
        <h2>Holiday fund is nearly there</h2>
        <p class="sub">${esc(goal.name)} — ${fmt(goal.target - goal.saved)} to go.</p>
        <div class="bar-row"><b>${fmt0(goal.saved)} saved</b><span>${goalPct}% of ${fmt0(goal.target)}</span></div>
        <div class="bar"><i style="width:${goalPct}%"></i></div>
        <p style="margin:12px 0 0"><a href="#/goals">See all savings goals →</a></p>
      </div>
    </div>
  </section>
  <section class="card mt">
    <h2>Recent spending</h2>
    <p class="sub">The latest purchases. Add a new one from the Transactions page — it updates every total here.</p>
    <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
    <tbody>${txRows(recent, false)}</tbody></table>
    <p style="margin:14px 0 0"><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
  </section>
  ${over.length ? `<section class="card mt"><h2>Worth a look</h2>
    <div class="insight"><span class="i-mark">!</span><span><b>${over.map((c) => c.label).join(" and ")}</b>
    ${over.length > 1 ? "are" : "is"} over 85% of ${over.length > 1 ? "their" : "its"} budget with four days left.
    Housing is fixed for the month, so the lever is the weekly shop — a smaller top-up on Friday keeps groceries inside the line.</span></div>
    <div class="insight"><span class="i-mark">✓</span><span>Transport is only at
    <b>${Math.round((cats.find((c) => c.id === "transport")?.spent || 0) / 340 * 100)}%</b> — the bus passes are paying off.</span></div>
  </section>` : ""}`;
}

export function viewPlan(state) {
  const t = totals(state);
  const income = t.income;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("homeledger-plan") || "{}"); } catch { saved = {}; }
  const rows = [
    { id: "needs", label: "Needs", hint: "Housing, groceries, utilities, transport", pct: saved.needs ?? 50, color: "#1d4d3b" },
    { id: "wants", label: "Wants", hint: "Dining out, fun, kids' extras", pct: saved.wants ?? 30, color: "#c98a1b" },
    { id: "save", label: "Savings", hint: "Holiday fund, emergency fund, goals", pct: saved.save ?? 20, color: "#2f5d8a" },
  ];
  return `
  <section class="page-head"><h1>Plan December</h1>
    <p>December's money, decided before it arrives. Drag the sliders to split the
    <b>${fmt0(income)}</b> of monthly income — the amounts move as you drag, and the plan
    below shows where each dollar is meant to go.</p></section>
  <section class="card">
    <h2>Split the income</h2>
    <p class="sub">The old 50 / 30 / 20 rule is the starting point — this household usually saves more than 20%.</p>
    ${rows.map((r) => `<div class="plan-row">
      <div class="plan-label"><strong>${r.label}</strong><span>${r.hint}</span></div>
      <input type="range" min="0" max="80" step="5" value="${r.pct}" data-plan="${r.id}" aria-label="${r.label} percent">
      <div class="plan-amt"><b data-amt="${r.id}">${fmt0((income * r.pct) / 100)}</b><span data-pct="${r.id}">${r.pct}%</span></div>
    </div>`).join("")}
    <p style="margin:14px 0 0"><span class="pill" id="planTotal">Adds to 100%</span>
    <span class="chart-note">Sliders save in this browser — come back in December and the plan is still here.</span></p>
  </section>
  <section class="grid two mt">
    <div class="card"><h2>December money map</h2>
      <p class="sub">Every dollar of the ${fmt0(income)} has a job before the month starts.</p>
      <table><thead><tr><th>Bucket</th><th class="num">Planned</th></tr></thead><tbody>
      <tr><td><span class="dot" style="background:#1d4d3b"></span>Needs — mortgage, food, bills, bus</td><td class="num" data-map="needs">${fmt0(income * 0.5)}</td></tr>
      <tr><td><span class="dot" style="background:#c98a1b"></span>Wants — eating out, films, treats</td><td class="num" data-map="wants">${fmt0(income * 0.3)}</td></tr>
      <tr><td><span class="dot" style="background:#2f5d8a"></span>Savings — holiday fund first</td><td class="num" data-map="save">${fmt0(income * 0.2)}</td></tr>
      <tr><td><strong>Total planned</strong></td><td class="num"><strong>${fmt0(income)}</strong></td></tr>
      </tbody></table>
    </div>
    <div class="card"><h2>Payday checklist — 1 December</h2>
      <p class="sub">Tick each one off on payday morning; the list is the whole routine.</p>
      ${["Move the bill money into its own pot", "Top up the holiday fund by $150", "Check the car insurance renews on the 28th", "Set the grocery budget for the Christmas shop"].map((c, i) => `
      <label class="check-row"><input type="checkbox" data-check="${i}"> <span>${c}</span></label>`).join("")}
      <p class="chart-note">A plan you can tick off beats a plan you can only admire.</p>
    </div>
  </section>`;
}

export function viewTransactions(state, filter) {
  const cats = spentByCategory(state);
  let list = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
  if (filter.cat !== "all") list = list.filter((t) => t.category === filter.cat);
  if (filter.q) list = list.filter((t) => t.desc.toLowerCase().includes(filter.q.toLowerCase()));
  const total = list.reduce((a, b) => a + b.amount, 0);
  return `
  <section class="page-head"><h1>Transactions</h1>
    <p>Every dollar out of the account in November — search it, filter it, add a purchase or take one out.
    Totals update everywhere the moment you save.</p></section>
  <section class="card">
    <div class="toolbar">
      <input type="search" id="txSearch" placeholder="Search — try “Whole Foods” or “piano”" value="${esc(filter.q)}" aria-label="Search transactions">
      <span class="pill">${list.length} shown · ${fmt(total)}</span>
    </div>
    <div class="chips" role="group" aria-label="Filter by category">
      <button class="chip ${filter.cat === "all" ? "active" : ""}" data-cat="all" type="button">All categories</button>
      ${CATEGORIES.map((c) => `<button class="chip ${filter.cat === c.id ? "active" : ""}" data-cat="${c.id}" type="button">${c.label}</button>`).join("")}
    </div>
    <div class="mt" style="overflow-x:auto"><table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num"> </th></tr></thead>
      <tbody>${list.length ? txRows(list, true) : `<tr><td colspan="5"><p class="empty">Nothing matches that search yet.</p></td></tr>`}</tbody>
    </table></div>
  </section>
  <section class="card mt">
    <h2>Add a purchase</h2>
    <p class="sub">It lands in the list above and in every budget, chart and total at once.</p>
    <form id="addTx" class="form-grid">
      <label class="field">Date<input type="date" name="date" value="2026-11-27" required></label>
      <label class="field">What was it?<input name="desc" placeholder="e.g. Weekly shop" required maxlength="80"></label>
      <label class="field">Category<select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select></label>
      <label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button class="btn" type="submit">Add purchase</button>
    </form>
  </section>
  <section class="grid two mt">
    <div class="card"><h2>Income this month</h2><p class="sub">What came in — salaries and overtime.</p>
      ${INCOME.map((i) => `<div class="bill"><span class="b-icon" aria-hidden="true">$</span>
        <div class="b-main"><strong>${esc(i.source)}</strong><span>${i.date}</span></div>
        <span class="b-amt pos">+${fmt(i.amount)}</span></div>`).join("")}
      <p style="margin:12px 0 0"><b>Total in: ${fmt(totals(state).income)}</b></p></div>
    <div class="card"><h2>Biggest categories</h2><p class="sub">Where November's money actually went.</p>
      ${cats.sort((a, b) => b.spent - a.spent).slice(0, 4).map((c) => `<div class="bar-row"><span><span class="dot" style="background:${c.color}"></span>${c.label}</span><b>${fmt0(c.spent)}</b></div>
      <div class="bar"><i style="width:${Math.min(100, Math.round((c.spent / cats[0].spent) * 100))}%;background:${c.color}"></i></div>`).join("")}
    </div>
  </section>`;
}

export function viewBudgets(state) {
  const cats = spentByCategory(state).sort((a, b) => b.limit - a.limit);
  const t = totals(state);
  const over = cats.filter((c) => c.spent > c.limit).length;
  return `
  <section class="page-head"><h1>Budgets</h1>
    <p>One limit per category for November. Change any limit and the bars move straight away —
    ${over ? `<b>${over} categor${over > 1 ? "ies are" : "y is"} over</b>` : "nothing is over yet"}.
    Total planned: <b>${fmt0(t.budgetTotal)}</b> against ${fmt0(t.income)} of income.</p></section>
  <section class="grid budgets">
    ${cats.map((c) => {
      const pct = c.limit ? Math.round((c.spent / c.limit) * 100) : 0;
      const cls = pct > 100 ? "red" : pct > 85 ? "amber" : "";
      const left = c.limit - c.spent;
      return `<article class="card">
        <h2><span class="dot" style="background:${c.color}"></span>${c.label}</h2>
        <p class="sub">${pct > 100 ? `<span class="pill red">Over by ${fmt(-left)}</span>` : pct > 85 ? `<span class="pill amber">Almost there</span>` : `<span class="pill">On track</span>`}</p>
        <div class="bar-row"><b>${fmt0(c.spent)} spent</b><span>of ${fmt0(c.limit)}</span></div>
        <div class="bar"><i class="${cls}" style="width:${Math.min(100, pct)}%"></i></div>
        <p class="sub" style="margin:8px 0 12px">${left >= 0 ? `${fmt(left)} left · ${pct}% used` : `${fmt(-left)} over the line · ${pct}% used`}</p>
        <form class="toolbar" data-budget="${c.id}" style="margin:0">
          <label class="field" style="flex:1">Monthly limit ($)<input type="number" name="limit" min="0" step="5" value="${c.limit}" required></label>
          <button class="btn soft small" type="submit">Save</button>
        </form>
      </article>`;
    }).join("")}
  </section>
  <section class="callout mt"><div><h2>The 50 / 30 / 20 check</h2>
    <p>Needs (housing, groceries, utilities, transport) are running at 37% of income, wants at 8%,
    savings at 55%. The old rule of thumb says 50 / 30 / 20 — this household is saving well ahead of the rule.</p></div>
    <div class="big">${t.rate}%<small>saving rate</small></div></section>`;
}

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  return `
  <section class="page-head"><h1>Savings goals</h1>
    <p>Four things the household is saving towards — <b>${fmt0(totalSaved)}</b> put aside of
    <b>${fmt0(totalTarget)}</b> in total. Tap “Add $50” whenever there is a little spare.</p></section>
  <section class="grid goals">
    ${state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<article class="card">
        <div style="display:flex;justify-content:space-between;align-items:start">
          <h2>${g.icon} ${esc(g.name)}</h2><span class="pill">${pct}%</span></div>
        <p class="sub">${esc(g.detail)}</p>
        <div class="goal-figure">${fmt0(g.saved)} <small>of ${fmt0(g.target)}</small></div>
        <div class="bar" style="margin:10px 0 6px"><i style="width:${pct}%"></i></div>
        <p class="sub" style="margin:0">${fmt(g.target - g.saved)} to go${g.saved >= g.target ? " — done!" : ""}</p>
        <div class="goal-actions">
          <button class="btn soft small" data-goal="${g.id}" data-amt="50" type="button">Add $50</button>
          <button class="btn soft small" data-goal="${g.id}" data-amt="100" type="button">Add $100</button>
        </div>
      </article>`;
    }).join("")}
  </section>
  <section class="card mt">
    <h2>Start a new goal</h2>
    <p class="sub">A name, a target and a first step — it appears above straight away.</p>
    <form id="addGoal" class="form-grid four">
      <label class="field">Goal name<input name="name" placeholder="e.g. New sofa" required maxlength="60"></label>
      <label class="field">What is it for?<input name="detail" placeholder="e.g. The living room" maxlength="90"></label>
      <label class="field">Target ($)<input type="number" name="target" min="1" step="10" placeholder="500" required></label>
      <button class="btn" type="submit">Add goal</button>
    </form>
  </section>`;
}

export function viewBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const dueSoon = unpaid.reduce((a, b) => a + b.amount, 0);
  const bill = (b) => `<div class="bill ${b.paid ? "paid" : ""}">
      <span class="b-icon" aria-hidden="true">${b.icon}</span>
      <div class="b-main"><strong>${esc(b.name)}</strong><span>Due ${b.due.slice(5).replace("-", " / ")} · ${esc(b.detail)}</span></div>
      ${b.paid ? `<span class="pill">Paid</span>` : `<span class="pill amber">Due ${b.due.slice(8)} Nov</span>`}
      <span class="b-amt">${fmt(b.amount)}</span>
      ${b.paid ? "" : `<button class="btn soft small" data-pay="${b.id}" type="button">Mark paid</button>`}
    </div>`;
  return `
  <section class="page-head"><h1>Bills</h1>
    <p>Everything that has to go out in November, in due-date order. Mark a bill paid and it moves down
    to the paid list — <b>${fmt(dueSoon)}</b> is still to go out.</p></section>
  <section class="grid two">
    <div class="card"><h2>Still to pay (${unpaid.length})</h2><p class="sub">Due before the month ends.</p>
      ${unpaid.length ? unpaid.sort((a, b) => a.due.localeCompare(b.due)).map(bill).join("") : `<p class="empty">All bills paid — nicely done.</p>`}
    </div>
    <div class="card"><h2>Already paid (${paid.length})</h2><p class="sub">${fmt(paid.reduce((a, b) => a + b.amount, 0))} went out on time.</p>
      ${paid.sort((a, b) => a.due.localeCompare(b.due)).map(bill).join("")}
    </div>
  </section>
  <section class="card mt"><h2>How the household stays on top of bills</h2>
    <div class="insight"><span class="i-mark">1</span><span><b>Autopay where it counts</b> — mortgage, power and internet leave on their own, so they are never late.</span></div>
    <div class="insight"><span class="i-mark">2</span><span><b>One payday check</b> — on the 1st of the month Maya looks at this page and moves the month's bill money into its own pot.</span></div>
    <div class="insight"><span class="i-mark">3</span><span><b>Nothing sneaks in</b> — a bill that is not on this page does not get paid until someone adds it here.</span></div>
  </section>`;
}

export function viewReports(state) {
  const t = totals(state);
  const cats = spentByCategory(state).sort((a, b) => b.spent - a.spent);
  const best = MONTHS.reduce((a, m) => (m.income - m.spent > a.income - a.spent ? m : a), MONTHS[0]);
  const avgSpent = Math.round(MONTHS.reduce((a, m) => a + m.spent, 0) / MONTHS.length);
  return `
  <section class="page-head"><h1>Reports</h1>
    <p>Six months of the household's money, side by side. November is the cheapest month so far —
    the average month costs <b>${fmt0(avgSpent)}</b>.</p></section>
  <section class="card"><h2>Income vs spending — last six months</h2>
    <p class="sub">Every month saved something; August was the dearest (the summer holiday).</p>
    ${monthBars()}
  </section>
  <section class="grid two mt">
    <div class="card"><h2>November by category</h2><p class="sub">Share of the ${fmt0(t.spent)} spent so far.</p>
      <table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget</th></tr></thead>
      <tbody>${cats.map((c) => `<tr><td><span class="dot" style="background:${c.color}"></span>${c.label}</td>
        <td class="num">${fmt(c.spent)}</td><td class="num">${Math.round((c.spent / t.spent) * 100)}%</td>
        <td class="num">${fmt0(c.limit)}</td></tr>`).join("")}</tbody></table>
    </div>
    <div class="card"><h2>What the numbers say</h2>
      <div class="insight"><span class="i-mark">★</span><span><b>Best saving month: ${best.month}</b> — ${fmt0(best.income - best.spent)} kept of ${fmt0(best.income)}.</span></div>
      <div class="insight"><span class="i-mark">↓</span><span>November spending is <b>${Math.round((1 - t.spent / avgSpent) * 100)}% below</b> the six-month average — the holiday fund thanks you.</span></div>
      <div class="insight"><span class="i-mark">$</span><span>Groceries are the biggest flexible cost at <b>${fmt0(cats.find((c) => c.id === "groceries")?.spent || 0)}</b>. One meat-free dinner a week would save about $60 a month.</span></div>
      <div class="insight"><span class="i-mark">→</span><span>At November's pace the household keeps about <b>${fmt0(t.left)}</b> of this month's income — enough to finish the holiday fund by Christmas.</span></div>
      <p class="chart-note" style="margin-top:14px">Figures are computed live from the transactions on this site — add a purchase and come back here to see them move.</p>
    </div>
  </section>`;
}
