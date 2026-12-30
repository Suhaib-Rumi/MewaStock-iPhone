const $ = (s) => document.querySelector(s);
const app = $("#app"),
  dialog = $("#dialog");
const pages = {
  home: "Dashboard",
  inventory: "Inventory",
  buy: "Buy",
  sell: "Sell",
  reports: "Reports",
  profile: "Profile & settings",
  editProfile: "Edit profile",
  password: "Change password",
  resetPassword: "Reset password",
  shop: "Shop information",
  alerts: "Stock alerts",
  prefs: "Stock alert settings",
  notifications: "Notifications",
  help: "Help & support",
  stock: "Stock monitoring",
  detail: "Product details",
  new: "Add product",
  add: "Add product",
  edit: "Edit product",
  adjust: "Stock adjustment",
  purchase: "Record purchase",
  sale: "Record sale",
  buyHistory: "Purchase history",
  sellHistory: "Sales history",
  history: "Stock history",
};
const tabs = ["home", "inventory", "buy", "sell", "reports"];
const tabIcons = [
  "layout-dashboard",
  "package",
  "package-plus",
  "package-minus",
  "file-down",
];
const kinds = { buy: "Purchase", sell: "Sale", adjust: "Stock adjustment" };
const forms = { purchase: "buy", sale: "sell", adjust: "adjust" };
let shop,
  db,
  view,
  stack = [],
  noticeTimer,
  working = false;
let screen = "login",
  id = 0,
  period = "Monthly",
  end = day(),
  photo = "",
  saved;
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icon = (n) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24">${icons[n]}</svg>`;
const fmt = (x) =>
  Number(x).toLocaleString("en-PK", { maximumFractionDigits: 3 });
const money = (n) => `<bdi>Rs. ${fmt(Math.round(n * 100) / 100)}</bdi>`;
const amount = (n, u) => `<bdi>${fmt(n)} ${t(u)}</bdi>`;
function dateText(d) {
  // Some Android WebViews return month codes such as M12 for ps-PK.
  if (lang === "ps") {
    const months = [
      "جنوري",
      "فبروري",
      "مارچ",
      "اپرېل",
      "مې",
      "جون",
      "جولای",
      "اګست",
      "سپتمبر",
      "اکتوبر",
      "نومبر",
      "دسمبر",
    ];
    const [year, month, date] = d.split("-");
    return Number(date) + " " + months[Number(month) - 1] + " " + year;
  }
  return new Date(d + "T12:00").toLocaleDateString(
    lang === "en" ? "en-GB" : "ur-PK",
    { day: "numeric", month: "short", year: "numeric" },
  );
}
const btn = (action, content, css = "btn") =>
  `<button type="button" class="${css}" data-act="${action}">${content}</button>`;
const go = (page, text = pages[page], symbol = "", css = "btn", key = 0) =>
  btn("go:" + page + ":" + key, (symbol ? icon(symbol) : "") + t(text), css);
const next = (page, key = 0) =>
  btn(
    "go:" + page + ":" + key,
    `${t(pages[page])}${icon("chevron-right")}`,
    "linkrow",
  );
const heading = (title, action = "") =>
  `<div class="line heading"><h2>${t(title)}</h2>${action}</div>`;
const pair = (a, b) =>
  `<div class="line pair"><span>${t(a)}</span><strong>${b}</strong></div>`;
const card = (body) => `<section class="card">${body}</section>`;
const noData = (msg = "No records yet") => `<p class="empty">${t(msg)}</p>`;
const submit = (label, symbol = "") =>
  `<p class="error" role="alert"></p><button class="btn" type="submit">${t(label)}${symbol ? icon(symbol) : ""}</button>`;
function field(
  label,
  name,
  value = "",
  type = "text",
  attrs = "",
  symbol = "",
  placeholder = "",
) {
  const password = type === "password";
  return `<label class="field"><span>${t(label)}</span><span class="control">${symbol ? icon(symbol) : ""}<input name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(t(placeholder))}" ${attrs} ${attrs.includes("optional") ? "" : "required"}>${password ? btn("eye", icon("eye"), "eye") : ""}</span></label>`;
}
function num(label, key, value = "", min = 0, step = "0.01") {
  return field(
    label,
    key,
    value,
    "number",
    `min="${min}" max="999999999" step="${step}" inputmode="decimal"`,
  );
}
const options = (items, v) =>
  items
    .map(
      ([key, name]) =>
        `<option value="${esc(key)}" ${String(key) === String(v) ? "selected" : ""}>${esc(name)}</option>`,
    )
    .join("");
const select = (label, key, items, v, attrs = "") =>
  `<label class="field"><span>${t(label)}</span><select name="${key}" ${attrs}>${options(items, v)}</select></label>`;
const language = () =>
  `<div class="language">${icon("globe")}<select aria-label="${t("Language")}" name="language">${options(Object.entries(languages), lang)}</select>${icon("chevron-down")}</div>`;
const logo = `<span class="brand" dir="ltr"><span class="mark"><img src="assets/mark.png" alt=""></span><span>Mewa<span>Stock</span></span></span>`;
const check = (label, key, checked) =>
  `<label class="line switch">${t(label)}<input type="checkbox" name="${key}" ${checked ? "checked" : ""}></label>`;
function toast(msg) {
  clearTimeout(noticeTimer);
  $("#toast").textContent = t(msg);
  noticeTimer = setTimeout(() => ($("#toast").textContent = ""), 3000);
}
