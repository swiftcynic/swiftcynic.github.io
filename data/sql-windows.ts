// Data and window-function logic for /writing/sql-windows.
// Every table here is a small made-up example, built so each function has something
// interesting to do (ties, duplicate dates, a seasonal year). The helpers below compute
// exactly what the SQL in the post returns (checked against DuckDB when the post was written).

export type Order = { id: number; customer: string; date: string; amount: number };

export const customers = ["Ana", "Ben", "Chloe", "Dev"] as const;

// Partition colours: the two chart identities from chartKit, then ink and the context grey.
export const customerColor: Record<string, string> = {
  Ana: "#016bc1",
  Ben: "#eb1600",
  Chloe: "#1b3139",
  Dev: "#90a5b1",
};

export const orders: Order[] = [
  { id: 101, customer: "Ana", date: "2025-03-02", amount: 42 },
  { id: 102, customer: "Ben", date: "2025-03-02", amount: 18 },
  { id: 103, customer: "Ana", date: "2025-03-05", amount: 65 },
  { id: 104, customer: "Chloe", date: "2025-03-06", amount: 120 },
  { id: 105, customer: "Dev", date: "2025-03-07", amount: 30 },
  { id: 106, customer: "Ben", date: "2025-03-09", amount: 54 },
  { id: 107, customer: "Chloe", date: "2025-03-11", amount: 35 },
  { id: 108, customer: "Ana", date: "2025-03-12", amount: 28 },
  { id: 109, customer: "Dev", date: "2025-03-14", amount: 75 },
  { id: 110, customer: "Ben", date: "2025-03-15", amount: 54 },
  { id: 111, customer: "Chloe", date: "2025-03-18", amount: 88 },
  { id: 112, customer: "Ana", date: "2025-03-20", amount: 91 },
];

export const shortDate = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]}`;
};

// ---------------------------------------------------------------- ROW_NUMBER
export type RnOrder = "date" | "amount";
export type RnRow = Order & { rn: number; tie: boolean };

/** ROW_NUMBER() OVER ([PARTITION BY customer] ORDER BY <date|amount> DESC), rows in output order. */
export function rowNumbers(partition: boolean, by: RnOrder): RnRow[] {
  const groups = partition ? customers.map((c) => orders.filter((o) => o.customer === c)) : [orders.slice()];
  const key = (o: Order) => (by === "date" ? o.date : String(o.amount).padStart(6, "0"));
  const out: RnRow[] = [];
  for (const g of groups) {
    const sorted = g.slice().sort((a, b) => (key(a) < key(b) ? 1 : key(a) > key(b) ? -1 : a.id - b.id));
    sorted.forEach((o, i) => {
      const tie = sorted.some((x) => x !== o && key(x) === key(o));
      out.push({ ...o, rn: i + 1, tie });
    });
  }
  return out;
}

// ---------------------------------------------------------------- ranking
export type Rep = { name: string; deals: number };

export const reps: Rep[] = [
  { name: "Priya", deals: 48 },
  { name: "Tom", deals: 41 },
  { name: "Mei", deals: 41 },
  { name: "Sam", deals: 41 },
  { name: "Omar", deals: 37 },
  { name: "Lena", deals: 37 },
  { name: "Kai", deals: 30 },
  { name: "Zoe", deals: 26 },
];

export type Ranked = Rep & { rowNumber: number; rank: number; denseRank: number; tied: boolean };

/** ROW_NUMBER, RANK and DENSE_RANK over ORDER BY deals DESC (name breaks ROW_NUMBER ties). */
export function rankAll(list: Rep[]): Ranked[] {
  const sorted = list.slice().sort((a, b) => b.deals - a.deals || a.name.localeCompare(b.name));
  let rank = 0;
  let dense = 0;
  let prev: number | null = null;
  return sorted.map((r, i) => {
    if (r.deals !== prev) {
      rank = i + 1;
      dense += 1;
      prev = r.deals;
    }
    const tied = sorted.filter((x) => x.deals === r.deals).length > 1;
    return { ...r, rowNumber: i + 1, rank, denseRank: dense, tied };
  });
}

// ---------------------------------------------------------------- monthly revenue
// Two years of monthly revenue in $k for a made-up online shop: steady growth, a soft
// February, and a big November–December holiday season.
export const months = [
  "2024-01", "2024-02", "2024-03", "2024-04", "2024-05", "2024-06",
  "2024-07", "2024-08", "2024-09", "2024-10", "2024-11", "2024-12",
  "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06",
  "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12",
];
export const revenue = [
  42.1, 39.8, 45.3, 44.0, 47.6, 46.2, 49.8, 51.3, 48.9, 53.7, 58.4, 71.2,
  52.6, 48.1, 55.9, 50.2, 57.8, 59.4, 56.1, 62.7, 60.3, 64.9, 69.5, 84.6,
];

export const monthLabel = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${String(y).slice(2)}`;
};

/** LAG(revenue, n) per month, null where there is no row n back. */
export const lagged = (n: number) => revenue.map((_, i) => (i - n >= 0 ? revenue[i - n] : null));

/** Percentage change against LAG(revenue, n), rounded to one decimal, null at the edge. */
export const pctChange = (n: number) =>
  lagged(n).map((p, i) => (p === null ? null : Math.round(((revenue[i] - p) / p) * 1000) / 10));

/** SUM(revenue) OVER ([PARTITION BY year] ORDER BY month), rounded to one decimal. */
export function runningTotal(byYear: boolean) {
  let acc = 0;
  return revenue.map((v, i) => {
    if (byYear && i > 0 && months[i].slice(0, 4) !== months[i - 1].slice(0, 4)) acc = 0;
    acc += v;
    return Math.round(acc * 10) / 10;
  });
}

// ---------------------------------------------------------------- ROWS vs RANGE
// Individual sales, several on the same day. ORDER BY sale_date alone has ties.
export const sales = [
  { id: 1, date: "2025-03-01", amount: 120 },
  { id: 2, date: "2025-03-02", amount: 80 },
  { id: 3, date: "2025-03-02", amount: 60 },
  { id: 4, date: "2025-03-03", amount: 150 },
  { id: 5, date: "2025-03-04", amount: 90 },
  { id: 6, date: "2025-03-04", amount: 40 },
  { id: 7, date: "2025-03-04", amount: 70 },
  { id: 8, date: "2025-03-05", amount: 110 },
];

/** Indexes of the rows inside row i's frame (UNBOUNDED PRECEDING to CURRENT ROW). */
export function frameOf(i: number, mode: "rows" | "range") {
  if (mode === "rows") return sales.map((_, j) => j).filter((j) => j <= i);
  return sales.map((_, j) => j).filter((j) => sales[j].date <= sales[i].date);
}
export const frameSum = (i: number, mode: "rows" | "range") => frameOf(i, mode).reduce((s, j) => s + sales[j].amount, 0);

// ---------------------------------------------------------------- daily orders
// Twelve weeks of daily orders: busier weekends, slow growth, noise, and a four-day sale.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const start = Date.UTC(2025, 8, 1); // Monday 1 September 2025
export const days = Array.from({ length: 84 }, (_, i) => new Date(start + i * 86400000).toISOString().slice(0, 10));
export const dailyOrders = (() => {
  const rnd = mulberry32(20250901);
  return days.map((_, i) => {
    const dow = i % 7; // 0 = Monday
    const weekend = dow === 5 ? 38 : dow === 6 ? 46 : dow === 4 ? 12 : 0;
    const sale = i >= 52 && i <= 55 ? 85 : 0;
    const noise = (rnd() - 0.5) * 50;
    return Math.round(118 + 0.45 * i + weekend + sale + noise);
  });
})();

/** AVG(orders) OVER (ORDER BY day ROWS BETWEEN n - 1 PRECEDING AND CURRENT ROW). */
export function movingAvg(n: number) {
  return dailyOrders.map((_, i) => {
    const from = Math.max(0, i - n + 1);
    const win = dailyOrders.slice(from, i + 1);
    return Math.round((win.reduce((a, b) => a + b, 0) / win.length) * 10) / 10;
  });
}
