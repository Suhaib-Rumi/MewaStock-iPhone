function navigate(page, key = 0, reset = false) {
  if (!+key && page === "sale") page = "sell";
  if (!+key && page === "purchase") page = "buy";
  if (page === "reports" && !stack.length) end = day();
  if (reset || tabs.includes(page) || page === "login") stack = [];
  else stack.push([screen, id]);
  if (page !== "register") googleSetup = null;
  screen = page;
  id = Number(key);
  photo = "";
  render();
}
function back() {
  if (dialog.open) {
    dialog.close();
    return;
  }
  const [page, key] = stack.pop() || [shop ? "home" : "login", 0];
  screen = page;
  id = key;
  photo = "";
  render();
}
window.mobileBack = () => {
  if (working) return true;
  if (dialog.open || stack.length || !["home", "login"].includes(screen)) {
    back();
    return true;
  }
  return false;
};
function render() {
  $("#toast").textContent = "";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  document.body.classList.toggle(
    "dark",
    localStorage.theme === "dark" && !!shop,
  );
  if (!shop) app.innerHTML = auth();
  else {
    view = ledger(shop);
    const main = tabs.includes(screen);
    const notification = alerts(true).length > 0;
    const head = main
      ? logo
      : `${btn("back", icon("arrow-left"), "circle")}<b>${t(pages[screen] || "MewaStock")}</b>`;
    const actions =
      btn(
        "go:notifications",
        icon("bell") + (notification ? "<i></i>" : ""),
        "circle",
      ) +
      btn(
        "go:profile",
        esc(shop.profile.owner.slice(0, 1).toUpperCase()),
        "avatar",
      );
    const tab = [
      "profile",
      "editProfile",
      "shop",
      "password",
      "resetPassword",
      "prefs",
      "notifications",
      "help",
    ].includes(screen)
      ? null
      : main
        ? screen
        : screen === "purchase" || screen === "buyHistory"
          ? "buy"
          : screen === "sale" || screen === "sellHistory"
            ? "sell"
            : "inventory";
    const nav = tabs
      .map((k, i) => go(k, pages[k], tabIcons[i], tab === k ? "active" : ""))
      .join("");
    app.innerHTML = `<div class="shell"><header><div class="bar"><div>${head}</div><div>${actions}</div></div></header><main class="page">${main && screen !== "home" ? `<h1>${t(pages[screen])}</h1>` : ""}${content()}</main><nav>${nav}</nav></div>`;
    if (["password", "resetPassword", "editProfile"].includes(screen))
      $("form").noValidate = true;
    if ($("form.simple")) refreshForm("start");
    $("header .avatar").ariaLabel = t(pages.profile);
    $("header div:nth-child(2) .circle").ariaLabel = t("Notifications");
    if (!main) $("header .circle").ariaLabel = t("Back");
  }
  document
    .querySelectorAll(".eye")
    .forEach((el) => (el.ariaLabel = t("Show or hide password")));
  window.scrollTo(0, 0);
  webAuth?.mountGoogle();
}
function content() {
  switch (screen) {
    case "home":
      return dashboard();
    case "inventory":
      return inventory();
    case "new":
      return fruitPicker();
    case "add":
      return addFruit();
    case "edit":
      return productForm();
    case "detail":
      return detail();
    case "buy":
    case "sell":
      return transactions();
    case "history":
    case "buyHistory":
    case "sellHistory":
      return historyPage();
    case "purchase":
    case "sale":
    case "adjust":
      return transactionForm();
    case "success":
      return success();
    case "reports":
      return reports();
    case "stock":
    case "alerts":
      return stockPage();
    default:
      return settings();
  }
}
