// HomeLedger seed data — the Alvarez household, November 2026.
// A family of four: Maya (teacher) and Daniel (nurse) Alvarez, two children.
// All figures are sample data shipped with the site; the app stores edits in
// localStorage and never sends anything anywhere.
export const HOUSEHOLD = {
  name: "The Alvarez household",
  members: "Maya & Daniel, plus Sofia (9) and Leo (6)",
  month: "2026-11",
  currency: "USD",
};

export const CATEGORIES = [
  { id: "housing",    label: "Housing",    color: "#1d4d3b", icon: "⌂" },
  { id: "groceries",  label: "Groceries",  color: "#4d8a5f", icon: "◉" },
  { id: "dining",     label: "Dining out", color: "#c98a1b", icon: "✦" },
  { id: "transport",  label: "Transport",  color: "#2f5d8a", icon: "➤" },
  { id: "utilities",  label: "Utilities",  color: "#7a6aa8", icon: "⚡" },
  { id: "kids",       label: "Kids & school", color: "#c25e7a", icon: "✎" },
  { id: "health",     label: "Health",     color: "#3d8f8a", icon: "+" },
  { id: "fun",        label: "Fun & treats", color: "#b3402e", icon: "♪" },
  { id: "other",      label: "Everything else", color: "#8a8578", icon: "•" },
];

export const INCOME = [
  { id: "inc-1", date: "2026-11-01", source: "Maya — teaching salary", amount: 4280 },
  { id: "inc-2", date: "2026-11-01", source: "Daniel — nursing salary", amount: 3120 },
  { id: "inc-3", date: "2026-11-14", source: "Daniel — overtime shifts", amount: 450 },
];

// Monthly budget limits per category (November 2026).
export const BUDGETS = [
  { category: "housing",    limit: 1850 },
  { category: "groceries",  limit: 780 },
  { category: "dining",     limit: 220 },
  { category: "transport",  limit: 340 },
  { category: "utilities",  limit: 310 },
  { category: "kids",       limit: 260 },
  { category: "health",     limit: 180 },
  { category: "fun",        limit: 200 },
  { category: "other",      limit: 150 },
];

// Spending so far in November 2026 (newest first). Amounts are what left the account.
export const TRANSACTIONS = [
  { id: "t-01", date: "2026-11-26", desc: "Whole Foods weekly shop", category: "groceries", amount: 142.60 },
  { id: "t-02", date: "2026-11-25", desc: "Electric bill — November", category: "utilities", amount: 118.40 },
  { id: "t-03", date: "2026-11-24", desc: "Leo's swimming lessons", category: "kids", amount: 65.00 },
  { id: "t-04", date: "2026-11-23", desc: "Sunday roast at Nonna's", category: "dining", amount: 58.20 },
  { id: "t-05", date: "2026-11-22", desc: "Petrol — Shell", category: "transport", amount: 44.10 },
  { id: "t-06", date: "2026-11-21", desc: "Pharmacy — Leo's inhaler", category: "health", amount: 24.50 },
  { id: "t-07", date: "2026-11-20", desc: "Cinema — Sofia, Leo & friends", category: "fun", amount: 38.00 },
  { id: "t-08", date: "2026-11-19", desc: "Trader Joe's weekly shop", category: "groceries", amount: 128.35 },
  { id: "t-09", date: "2026-11-18", desc: "Bus passes — Maya & Daniel", category: "transport", amount: 72.00 },
  { id: "t-10", date: "2026-11-17", desc: "School lunch money — Sofia", category: "kids", amount: 40.00 },
  { id: "t-11", date: "2026-11-16", desc: "Takeaway pizza Friday", category: "dining", amount: 32.75 },
  { id: "t-12", date: "2026-11-15", desc: "Mortgage payment", category: "housing", amount: 1650.00 },
  { id: "t-13", date: "2026-11-14", desc: "Water bill", category: "utilities", amount: 62.30 },
  { id: "t-14", date: "2026-11-13", desc: "New winter coats — Sofia & Leo", category: "kids", amount: 96.40 },
  { id: "t-15", date: "2026-11-12", desc: "Whole Foods weekly shop", category: "groceries", amount: 151.80 },
  { id: "t-16", date: "2026-11-11", desc: "Dentist check-up — Maya", category: "health", amount: 85.00 },
  { id: "t-17", date: "2026-11-10", desc: "Petrol — Shell", category: "transport", amount: 41.60 },
  { id: "t-18", date: "2026-11-09", desc: "Bookshop — Sofia's birthday books", category: "fun", amount: 27.90 },
  { id: "t-19", date: "2026-11-08", desc: "Internet & mobile", category: "utilities", amount: 94.00 },
  { id: "t-20", date: "2026-11-07", desc: "Farmers' market", category: "groceries", amount: 56.45 },
  { id: "t-21", date: "2026-11-06", desc: "Lunch with colleagues", category: "dining", amount: 18.50 },
  { id: "t-22", date: "2026-11-05", desc: "Home insurance — monthly", category: "housing", amount: 112.00 },
  { id: "t-23", date: "2026-11-04", desc: "Sofia's piano lessons", category: "kids", amount: 80.00 },
  { id: "t-24", date: "2026-11-03", desc: "Pharmacy — vitamins", category: "health", amount: 19.80 },
  { id: "t-25", date: "2026-11-02", desc: "Whole Foods weekly shop", category: "groceries", amount: 139.20 },
  { id: "t-26", date: "2026-11-01", desc: "Streaming — films & music", category: "fun", amount: 24.99 },
  { id: "t-27", date: "2026-11-01", desc: "Council tax — November", category: "housing", amount: 88.00 },
];

export const BILLS = [
  { id: "b-1", name: "Mortgage payment", detail: "First Community Bank · autopay", due: "2026-11-15", amount: 1650.00, paid: true, icon: "⌂" },
  { id: "b-2", name: "Electric bill", detail: "City Power · autopay", due: "2026-11-25", amount: 118.40, paid: true, icon: "⚡" },
  { id: "b-3", name: "Internet & mobile", detail: "NorthNet · autopay", due: "2026-11-08", amount: 94.00, paid: true, icon: "⌁" },
  { id: "b-4", name: "Water bill", detail: "City Water", due: "2026-11-14", amount: 62.30, paid: true, icon: "◍" },
  { id: "b-5", name: "Home insurance", detail: "SafeHome Mutual · monthly", due: "2026-11-05", amount: 112.00, paid: true, icon: "⛨" },
  { id: "b-6", name: "Car insurance", detail: "SafeDrive · monthly", due: "2026-11-28", amount: 96.50, paid: false, icon: "➤" },
  { id: "b-7", name: "Sofia's piano lessons", detail: "Mrs. Okafor · bank transfer", due: "2026-11-30", amount: 80.00, paid: false, icon: "♪" },
  { id: "b-8", name: "Gym — Daniel", detail: "Riverside Fitness", due: "2026-11-29", amount: 34.00, paid: false, icon: "✦" },
];

export const GOALS = [
  { id: "g-1", name: "Summer holiday — Cornwall", detail: "Cottage by the sea, two weeks in July", target: 2400, saved: 1680, icon: "☀" },
  { id: "g-2", name: "Emergency fund", detail: "Three months of essentials, for peace of mind", target: 9000, saved: 6150, icon: "⛨" },
  { id: "g-3", name: "Leo's new bike", detail: "His birthday is in March — a red one, he says", target: 320, saved: 210, icon: "➤" },
  { id: "g-4", name: "New washing machine", detail: "The old one rattles on spin cycle", target: 650, saved: 380, icon: "◍" },
];

// Six-month picture for Reports: income and spending per month.
export const MONTHS = [
  { month: "Jun 2026", income: 7850, spent: 4920 },
  { month: "Jul 2026", income: 7850, spent: 5340 },
  { month: "Aug 2026", income: 8300, spent: 5810 },
  { month: "Sep 2026", income: 7850, spent: 4710 },
  { month: "Oct 2026", income: 7850, spent: 5055 },
  { month: "Nov 2026", income: 7850, spent: 3512 },
];

export const fmt = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmt0 = (n) => "$" + Math.round(n).toLocaleString("en-US");

export const catById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
