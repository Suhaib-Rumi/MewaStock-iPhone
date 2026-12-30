const current = () => view.products.find((p) => p.id === id);
const nameOf = (p) => p.name || t(types[p.category]);
const categoryName = (n) =>
  n < 10
    ? t(n === 9 ? "Other dry fruits" : types[n]) +
      (lang === "en" && n < 9 ? " · " + aliases[n] : "")
    : shop.categories[n - 10];
const picture = (p) =>
  p.photo || `assets/${p.category < 10 ? p.category : 8}.webp`;
const img = (p) => `<img class="thumb" alt="" src="${picture(p)}">`;
const categories = () =>
  [...types, ...shop.categories].map((_, i) => [i, categoryName(i)]);
const productOptions = () => view.products.map((p) => [p.id, nameOf(p)]);
const status = (p) =>
  !p.stock
    ? "Out of stock"
    : p.stock < p.min || (shop.prefs.equal && p.stock === p.min)
      ? "Low stock"
      : "In stock";
const badge = (p) =>
  `<small class="badge ${!p.stock ? "red" : status(p) === "Low stock" ? "amber" : ""}">${t(status(p))}</small>`;
const alerts = (enabled = false) =>
  view.products
    .filter(
      (p) =>
        status(p) !== "In stock" &&
        (!enabled ||
          (shop.prefs.alerts && shop.prefs[p.stock ? "low" : "out"])),
    )
    .sort((a, b) => a.stock - b.stock);
const metric = (key, value, symbol = "", dest = "") =>
  btn(
    "go:" + dest,
    `${symbol ? icon(symbol) : ""}<span>${t(key)}</span><strong>${value}</strong>`,
    "metric",
  );
function quantity(items, key) {
  return (
    units
      .map((u) => {
        const n = sum(
          items.filter((x) => (x.p || x).unit === u),
          (x) => x[key],
        );
        return n ? amount(n, u) : "";
      })
      .filter(Boolean)
      .join(" · ") || "0"
  );
}
function hero(label, value, sub, dest = "reports") {
  return btn(
    "go:" + dest,
    `<span>${t(label)} ${icon("arrow-up-right")}</span><strong>${value}</strong><span>${sub}</span>`,
    "hero",
  );
}
function dashboard() {
  const p = shop.profile,
    rows = view.rows;
  const today = stats(rows.filter((e) => e.date === day()));
  const sales = (period) =>
    money(
      stats(rows.filter((e) => e.date >= startDate(period, day()))).revenue,
    );
  return (
    `<div class="line shopname"><b>${esc(p.shop)} ${p.demo ? " · " + t("Demo shop") : ""}</b><span>${dateText(day())}</span></div>` +
    hero(
      "Today’s sales",
      money(today.revenue),
      `${t("Sold")} ${quantity(today.sales, "qty")} · ${t("Profit")} ${money(today.profit)}`,
      "sellHistory",
    ) +
    heading("Quick actions") +
    `<div class="grid three quick">${go("new", "Add product", "image-plus", "")}${go("buy", "Buy", "plus", "")}${go("sell", "Sell", "minus", "")}</div>` +
    heading("Sales overview") +
    card(
      pair("Today", sales("Daily")) +
        pair("This week", sales("Weekly")) +
        pair("This month", sales("Monthly")),
    )
  );
}
function inventory() {
  return `<div class="line">${go("new", "Add product", "plus")}${go("stock", "Stock monitoring", "boxes", "btn outline")}</div>
 <div class="search">${field("", "query", "", "search", "optional", "search", "Search products or categories")}${select("", "category", [["", "All categories"].map(t), ...categories()], "")}</div>
 <div id="list" class="products">${productList()}</div>`;
}
function productList(query = "", category = "") {
  const filtered = view.products.filter(
    (p) =>
      (category === "" || p.category === +category) &&
      [
        nameOf(p),
        categoryName(p.category),
        types[p.category],
        aliases[p.category],
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    filtered
      .map((p) =>
        btn(
          "go:detail:" + p.id,
          `<div class="line">${img(p)}<div class="grow"><b>${esc(nameOf(p))}</b><small>${esc(categoryName(p.category))}</small></div>${badge(p)}</div>
 <div class="line price"><span>${t("Purchase")} / ${t("Sale")}</span><bdi>Rs. ${fmt(p.cost)} / ${fmt(p.price)}</bdi></div>` +
            balances(p),
          "card product",
        ),
      )
      .join("") || noData("No matching products")
  );
}
function balances(p) {
  return `<div class="balances">${[
    ["Purchased", "bought"],
    ["Sold", "sold"],
    ["Remaining", "stock"],
  ]
    .map(
      ([k, v]) => `<div>${t(k)}<strong>${amount(p[v], p.unit)}</strong></div>`,
    )
    .join("")}</div>`;
}
function detail() {
  const p = current();
  return (
    card(
      `<div class="line">${img(p)}<div class="grow"><h2>${esc(nameOf(p))}</h2><small>${esc(categoryName(p.category))}</small></div>${badge(p)}</div><p>${esc(p.description)}</p>` +
        balances(p),
    ) +
    card(
      pair("Average purchase cost", money(p.average)) +
        pair("Selling price", money(p.price)) +
        pair("Estimated profit", money(p.price - p.average)) +
        pair("Minimum stock", amount(p.min, p.unit)),
    ) +
    `<div class="line">${go("purchase", "Buy", "plus", "btn", id)}${go("sale", "Sell", "minus", "btn", id)}</div>` +
    card(
      ["edit", "adjust", "buyHistory", "sellHistory", "history"]
        .map((k) => next(k, id))
        .join(""),
    ) +
    btn("delete", icon("trash-2") + t("Delete product"), "btn danger")
  );
}
function productForm() {
  const p = current() || { category: 0, unit: "kg", min: 0 };
  const locked = view.rows.some((e) => e.id === id);
  photo = p.photo || "";
  return (
    `<form><label class="upload">${img(p)}${icon("image-plus")}${t("Choose image")}<input name="photo" type="file" accept="image/*" hidden></label>` +
    field(
      "Product name",
      "name",
      id ? nameOf(p) : "",
      "text",
      'maxlength="80"',
    ) +
    select(
      "Category",
      "category",
      [...categories(), ["new", "+ " + t("New category")]],
      p.category,
    ) +
    `<div hidden id="newCategory">${field("New category", "custom", "", "text", 'optional maxlength="60"')}</div>` +
    field(
      "Description",
      "description",
      p.description,
      "text",
      'optional maxlength="300"',
    ) +
    `<div class="grid">${num(t("Purchase price") + " (Rs.)", "cost", p.cost)}${num(t("Selling price") + " (Rs.)", "price", p.price)}</div>` +
    select(
      "Unit",
      "unit",
      units.map((u) => [u, t(u)]),
      p.unit,
      locked ? "disabled" : "",
    ) +
    (locked
      ? `<p>${t("Each product keeps its unit after the first transaction.")}</p>`
      : "") +
    (!id ? num("Initial stock", "qty", 0, 0, "0.001") : "") +
    num("Minimum stock", "min", p.min, 0, "0.001") +
    submit("Save product") +
    "</form>"
  );
}
function stockPage() {
  const warn = screen === "alerts",
    list = warn ? alerts() : view.products;
  return (
    `<div class="grid">${warn ? metric("Low stock", list.filter((p) => p.stock).length, "", "prefs") + metric("Out of stock", list.filter((p) => !p.stock).length, "", "prefs") : metric("Purchased", quantity(list, "bought"), "", "buy") + metric("Sold", quantity(list, "sold"), "", "sell")}</div>` +
    (warn
      ? go("prefs", "Stock alert settings", "settings", "btn outline")
      : card(
          pair("Available stock", quantity(list, "stock")) +
            next("alerts") +
            next("adjust") +
            next("history"),
        )) +
    (list
      .map((p) =>
        card(
          btn(
            "go:detail:" + p.id,
            `${img(p)}<div class="grow"><b>${esc(nameOf(p))}</b><small>${amount(p.stock, p.unit)}</small></div>${badge(p)}`,
            "line full",
          ) +
            (warn
              ? pair("Minimum stock", amount(p.min, p.unit)) +
                go("purchase", "Record purchase", "plus", "btn", p.id)
              : balances(p) + next("history", p.id)),
        ),
      )
      .join("") || noData(warn ? "All clear" : "No records yet")) +
    (warn ? go("stock") : "")
  );
}
