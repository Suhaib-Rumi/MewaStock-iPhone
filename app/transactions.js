function entries(rows, full = false) {
  return rows.length
    ? card(
        rows
          .map(
            (e) =>
              `<article><div class="line">${img(e.p)}<div class="grow"><b>${esc(nameOf(e.p))}</b><small>${t(kinds[e.kind])} · ${dateText(e.date)}</small></div><strong>${e.kind === "adjust" ? "−" + amount(e.qty, e.p.unit) : money(e.total)}</strong></div>${full ? pair(amount(e.qty, e.p.unit) + (e.kind === "adjust" ? "" : " × " + money(e.price)), '<bdi dir="ltr">' + amount(e.before, e.p.unit) + " → " + amount(e.after, e.p.unit) + "</bdi>") + (e.kind === "sell" ? pair("Gross profit", money(e.profit)) : "") + `<small>${t(e.reason || "")} ${esc(e.notes)}</small>` : ""}</article>`,
          )
          .join(""),
      )
    : noData();
}
function transactions() {
  const buying = screen === "buy";
  const products = view.products
    .slice()
    .sort((a, b) => (buying ? 0 : Number(!a.stock) - Number(!b.stock)));
  const tiles = products.map((p) =>
    tile(
      p,
      "go:" + (buying ? "purchase" : "sale") + ":" + p.id,
      buying ? "plus" : "minus",
    ),
  );
  return (
    heading(
      buying ? "What did you buy?" : "What did you sell?",
      go(screen + "History", "History", "history", "text"),
    ) +
    (products.length
      ? `<div class="pictures">${tiles.join("")}</div>`
      : noData("Add your first product")) +
    (buying || !products.length
      ? go("new", "Add product", "image-plus", "btn outline")
      : "")
  );
}
function historyPage() {
  const products = [
    ...new Map(view.rows.map((e) => [e.id, nameOf(e.p)])).entries(),
  ];
  if (current() && !products.some((x) => x[0] === id))
    products.push([id, nameOf(current())]);
  return (
    `<div class="filters">${select("Product", "filter", [[0, t("All products")], ...products], id)}${select(
      "Date",
      "range",
      ["All time", "Daily", "Weekly", "Monthly"].map((k) => [k, t(k)]),
      "All time",
    )}<div class="grid">${field("From", "from", "", "date", "optional")}${field("To", "to", day(), "date", "optional")}</div></div><div id="rows">${entries(filteredRows(id), true)}</div>` +
    go(
      screen === "buyHistory"
        ? "purchase"
        : screen === "sellHistory"
          ? "sale"
          : "adjust",
      undefined,
      "plus",
      "btn",
      id,
    )
  );
}
function filteredRows(key, from = "", to = day()) {
  return view.rows.filter(
    (e) =>
      (!key || e.id === key) &&
      e.date >= from &&
      e.date <= (to || day()) &&
      (screen === "history" || screen === e.kind + "History"),
  );
}
function transactionForm() {
  if (!view.products.length) return noData() + go("new", "Add product", "plus");
  if (!current()) id = view.products[0].id;
  const p = current(),
    sale = screen === "sale";
  const extra =
    field("Date", "date", day(), "date", `max="${day()}"`) +
    field("Notes (optional)", "notes", "", "text", 'optional maxlength="500"');
  if (screen === "adjust") {
    return `<form>${select("Product", "id", productOptions(), id)}${pair("Available stock", amount(p.stock, p.unit))}${num(t("Quantity to remove") + " (" + t(p.unit) + ")", "qty", "", 0.001, 0.001)}${select(
      "Reason",
      "reason",
      ["Damaged stock", "Missing stock"].map((k) => [k, t(k)]),
    )}${extra}<div id="preview">${pair("Remaining", amount(p.stock, p.unit))}</div>${submit("Stock adjustment")}</form>`;
  }
  if (sale && !p.stock)
    return (
      productHeading(p) +
      noData("Out of stock") +
      go("purchase", "Buy", "plus", "btn", p.id)
    );
  return `<form class="simple">${productHeading(p)}${stepper(sale, p.unit)}
 ${sale ? num(t("Money received") + " (Rs.)", "total") : priceFields(p.unit, p)}
 <div id="preview" aria-live="polite"></div>
 <details><summary>${t("Date and notes")}</summary>${extra}</details>
 ${submit(sale ? "Save sale" : "Save purchase", "check")}</form>`;
}
function success() {
  const { page, p, e } = saved;
  return (
    `<div class="center success">${icon("circle-check")}<h1>${t({ sale: "Sale recorded", purchase: "Purchase recorded", adjust: "Stock adjusted" }[page])}</h1>${img(p)}<h2>${esc(nameOf(p))}</h2></div>` +
    card(
      pair("Quantity", amount(e.qty, p.unit)) +
        (page !== "adjust" ? pair("Total", money(e.total)) : "") +
        (page === "sale" ? pair("Gross profit", money(e.profit)) : "") +
        pair("Remaining", amount(p.stock, p.unit)),
    ) +
    go(page === "sale" ? "home" : page === "adjust" ? "stock" : "inventory") +
    go(
      page,
      "Record another",
      page === "sale" ? "minus" : "plus",
      "btn outline",
    )
  );
}
