// Dates are local calendar dates, so midnight follows the shop's time zone.
function day(offset = 0, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
const shift = (date, n) => day(n, new Date(date + "T12:00"));
const sum = (items, pick) =>
  items.reduce((total, item) => total + pick(item), 0);
const round = (n) => Math.round(n * 1000) / 1000;
const types = [
  "Almonds",
  "Cashews",
  "Pistachios",
  "Walnuts",
  "Dates",
  "Figs",
  "Raisins",
  "Peanuts",
  "Dried apricots",
  "Mixed dry fruits",
];
const aliases = [
  "Badam",
  "Kaju",
  "Pista",
  "Akhrot",
  "Khajoor",
  "Anjeer",
  "Kishmish",
  "Moong Phali",
  "Khubani",
  "Other",
];
const units = ["kg", "gram", "packet", "box"];
function newShop(profile) {
  return {
    profile,
    products: [],
    entries: [],
    categories: [],
    prefs: { low: true, out: true, summary: true, alerts: true, equal: true },
  };
}
function sampleShop() {
  const shop = newShop({
    owner: "Ahmed Khan",
    shop: "Khan Dry Fruits",
    email: "ahmed@example.com",
    phone: "0300 1234567",
    city: "Lahore",
    demo: true,
  });
  const values = [
    [50, 32, 2400, 3000, 5],
    [30, 26, 3200, 4000, 5],
    [20, 20, 4000, 5000, 3],
    [25, 15, 1800, 2400, 5],
    [40, 20, 800, 1200, 5],
    [15, 9, 2200, 2800, 3],
    [25, 13, 1000, 1400, 5],
    [30, 10, 400, 600, 5],
    [15, 9, 1600, 2200, 3],
    [10, 6, 1200, 1600, 2],
  ];
  values.forEach(([qty, sold, cost, price, min], category) => {
    const id = category + 1;
    shop.products.push({ id, category, cost, price, min, unit: "kg" });
    const add = (kind, qty, price, offset) =>
      shop.entries.push({ id, kind, qty, price, date: day(offset) });
    add("buy", category === 0 ? qty - 10 : qty, cost, -15);
    const today = [2, 0, 0, 0, 1][category] || 0;
    const week = [8, 4, 0, 0, 7, 2, 2][category] || 0;
    add("sell", sold - today - week, price, -12 + (category % 6));
    if (week) add("sell", week, price, -6 + (category % 6));
    if (!category) add("buy", 10, cost, -1);
    if (today) add("sell", today, price, 0);
  });
  return shop;
}
// Replay in date and entry order. Reject backdated changes that would
// leave a negative balance on any later day. Never reprice an earlier sale.
function ledger(shop, through = day()) {
  const products = shop.products.map((p) => ({
    ...p,
    bought: 0,
    sold: 0,
    removed: 0,
    stock: 0,
    average: p.cost,
  }));
  const byId = new Map(products.map((p) => [p.id, p]));
  const rows = shop.entries
    .filter((e) => e.date <= through)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => {
      const p = byId.get(e.id),
        before = p.stock;
      if (e.kind === "buy") {
        p.stock = round(before + e.qty);
        p.average = (before * p.average + e.qty * e.price) / p.stock;
        p.bought = round(p.bought + e.qty);
      } else {
        p.stock = round(before - e.qty);
        if (p.stock < 0) throw Error("Not enough stock");
        if (e.kind === "sell") p.sold = round(p.sold + e.qty);
        else p.removed = round(p.removed + e.qty);
      }
      const total = e.price * e.qty,
        cost = p.average * e.qty;
      return {
        ...e,
        p,
        total,
        cost,
        profit: total - cost,
        before,
        after: p.stock,
      };
    });
  return {
    products: products.filter((p) => !p.deleted || p.deleted > through),
    rows: rows.reverse(),
  };
}
function stats(rows) {
  const sales = rows.filter((e) => e.kind === "sell"),
    buys = rows.filter((e) => e.kind === "buy");
  const revenue = sum(sales, (e) => e.total),
    cost = sum(sales, (e) => e.cost);
  return {
    sales,
    buys,
    revenue,
    cost,
    profit: revenue - cost,
    spent: sum(buys, (e) => e.total),
  };
}
function startDate(period, end) {
  if (period === "Daily") return end;
  if (period === "Weekly") return shift(end, -6);
  if (period === "Monthly") return end.slice(0, 8) + "01";
  return "";
}
if (typeof module !== "undefined")
  module.exports = { day, ledger, stats, sampleShop, newShop, startDate };
