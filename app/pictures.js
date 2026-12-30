// Built-in fruit pictures are shared by the new product and stock screens.
function tile(p, action, sign = "") {
  const stock = p.id
    ? `<span>${p.stock ? amount(p.stock, p.unit) : t("Out of stock")}</span>`
    : "";
  const symbol = sign ? `<i>${icon(sign)}</i>` : "";
  return `<button type="button" class="tile ${sign}" data-act="${action}">
 ${img(p)}${symbol}<b>${esc(nameOf(p))}</b>${stock}</button>`;
}
function fruitPicker() {
  const choices = types.map((_, category) => {
    const existing = view.products.find(
      (p) => p.category === category && !p.name,
    );
    return existing
      ? tile(existing, "go:purchase:" + existing.id, "plus")
      : tile({ category }, "go:add:" + (category + 1));
  });
  return (
    heading("Choose a picture") +
    `<div class="pictures">${choices.join("")}${btn("go:add:11", icon("image-plus") + t("Other product"), "tile other")}</div>`
  );
}
function productHeading(p) {
  return `<div class="chosen">${img(p)}<div><h2>${esc(nameOf(p))}</h2>${p.id ? `<p>${t("Available stock")} · ${amount(p.stock, p.unit)}</p>` : ""}</div></div>`;
}
function stepper(sale = false, unit = "kg") {
  const label = sale ? "Remaining" : "Quantity";
  const input =
    '<input type="number" aria-label="' +
    t(sale ? "Sold" : "Quantity") +
    '" inputmode="decimal" name="qty" min="0.001" max="999999999" step="0.001" value="0" required>';
  return `<div class="stepper ${sale ? "selling" : ""}"><div class="step-label">${t(label)} (${t(unit)})</div>
 <div class="count" dir="ltr">
 ${btn("step:minus", icon("minus"), "decrease")}
 ${sale ? '<strong id="balance"></strong>' : input}
 ${btn("step:plus", icon("plus"), "increase")}</div>
 <small>${t(sale ? "Tap − for each unit sold" : "Tap + to add stock")}</small>${sale ? '<label class="soldqty">' + t("Sold") + " (" + t(unit) + ")" + input + "</label>" : ""}</div>`;
}
function priceFields(unit, p = {}) {
  return `<div class="grid prices">${num(t("Buy price") + " / " + t(unit), "cost", p.cost)}${num(t("Sell price") + " / " + t(unit), "price", p.price)}</div>`;
}
function addFruit() {
  const custom = id > types.length,
    category = custom ? 9 : id - 1;
  photo = "";
  return `<form class="simple">${
    custom
      ? `<label class="upload">${img({ category })}${icon("image-plus")}${t("Choose image")}<input type="file" name="photo" accept="image/*" hidden></label>` +
        field("Product name", "name", "", "text", 'maxlength="80"') +
        select(
          "Category",
          "category",
          [...categories(), ["new", "+ " + t("New category")]],
          category,
        ) +
        `<div hidden id="newCategory">${field("New category", "custom", "", "text", 'optional maxlength="60"')}</div>`
      : productHeading({ category }) +
        `<input type="hidden" name="category" value="${category}">`
  }
 ${stepper()}${priceFields("kg")}<div id="preview" aria-live="polite"></div>
 <details><summary>${t("More options")}</summary>
 ${select(
   "Unit",
   "unit",
   units.map((u) => [u, t(u)]),
   "kg",
 )}${num("Minimum stock", "min", 0, 0, 0.001)}${field("Description", "description", "", "text", 'optional maxlength="300"')}</details>${submit("Save product", "check")}</form>`;
}
function refreshForm(changed) {
  const a = $("form.simple").elements;
  const adding = screen === "add",
    sale = screen === "sale";
  const p = adding ? null : current(),
    unit = adding ? a.unit.value : p.unit;
  const qty = +a.qty.value;
  const isWhole = ["box", "packet"].includes(unit);
  a.qty.min = a.qty.step = isWhole ? "1" : "0.001";
  if (adding) {
    $(".step-label").textContent = t("Quantity") + " (" + t(unit) + ")";
    $(".prices .field:first-child span").textContent =
      t("Buy price") + " / " + t(unit);
    $(".prices .field:last-child span").textContent =
      t("Sell price") + " / " + t(unit);
  }
  const count = $(".count");
  count.querySelector(".decrease").ariaLabel = t(
    sale ? "Sell one more" : "One less",
  );
  count.querySelector(".increase").ariaLabel = t(sale ? "Undo one" : "Add one");
  count.querySelector(sale ? ".increase" : ".decrease").disabled = qty <= 0;
  if (sale) count.querySelector(".decrease").disabled = qty >= p.stock;
  const message = $("#preview");
  if (sale) {
    if (changed === "qty" || changed === "start")
      a.total.value =
        qty > 0 ? (qty * p.price).toFixed(2).replace(/\.00$/, "") : "";
    $("#balance").textContent = fmt(round(p.stock - qty));
    const date = a.date.value || day();
    const cost =
      ledger(shop, date).products.find((x) => x.id === p.id)?.average ??
      p.average;
    message.innerHTML =
      qty > p.stock
        ? `<b class="error">${t("Not enough stock")}</b>`
        : pair("Profit", money(+a.total.value - qty * cost));
  } else {
    const cost = +a.cost.value;
    message.innerHTML =
      pair("Total cost", money(qty * cost)) +
      (a.price.value && a.cost.value
        ? pair(t("Profit") + " / " + t(unit), money(+a.price.value - cost))
        : "");
  }
}
function changeCount(sign) {
  const a = $("form.simple").elements;
  const sale = screen === "sale",
    increase = sale ? sign === "minus" : sign === "plus";
  const limit = sale ? current().stock : 999999999;
  // The last tap can sell less than one unit. Restore just that fraction first.
  const previous =
    sale && +a.qty.value === limit && limit % 1
      ? Math.floor(limit)
      : +a.qty.value - 1;
  const next = round(increase ? +a.qty.value + 1 : previous);
  a.qty.value = Math.max(0, Math.min(next, limit));
  a.qty.dispatchEvent(new Event("input", { bubbles: true }));
}
