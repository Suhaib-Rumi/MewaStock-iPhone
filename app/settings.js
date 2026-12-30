function settings() {
  const p = shop.profile,
    f = shop.prefs;
  switch (screen) {
    case "profile":
      return (
        card(
          `<h2>${esc(p.owner)}</h2><p>${esc(p.shop)}${p.city ? " · " + esc(p.city) : ""}</p><small>${esc(p.email)} · ${esc(p.phone)}</small>`,
        ) +
        card(
          next("editProfile") +
            (p.demo ? "" : next("password") + signInSettings()) +
            next("shop"),
        ) +
        card(
          pair("Currency", "PKR · Rs.") +
            `<div class="line">${t("Language")}${language()}</div>` +
            check("Dark theme", "dark", localStorage.theme === "dark") +
            next("notifications") +
            next("prefs") +
            next("help") + (webAuth ? btn("share-app", t("Share MewaStock") + icon("chevron-right"), "linkrow") : ""),
        ) +
        btn("logout", icon("log-out") + t("Log out"), "btn danger") +
        `<p class="center">${t(p.demo ? "Demo changes reset on logout." : "Shop data stays on this device. Uninstalling deletes it.")}</p>`
      );
    case "resetPassword":
      return "<form>" + passwords() + submit("Reset password") + "</form>";
    case "password":
      return `<form>${field("Current password", "current", "", "password")}${go("resetPassword", "Forgot password?", "", "text forgot")}${passwords()}${submit("Change password")}</form>`;
    case "editProfile":
      return `<form>${profileFields(p)}${submit("Save")}</form>`;
    case "shop":
      return `<form>${field("Shop name", "shop", p.shop)}${field("City", "city", p.city, "text", "optional")}${pair("Owner name", esc(p.owner))}${pair("Phone number", esc(p.phone))}${pair("Currency", "PKR · Rs.")}${pair("Language", languages[lang])}${submit("Save")}</form>`;
    case "prefs":
      return `<form>${check("Stock notifications", "alerts", f.alerts)}${check("Alert at minimum level", "equal", f.equal)}${heading("Minimum stock")}${view.products.map((x) => num(esc(nameOf(x)) + " (" + t(x.unit) + ")", "min" + x.id, x.min, 0, 0.001)).join("")}${submit("Save")}</form>`;
    case "notifications":
      return (
        (f.summary
          ? card(
              pair(
                "Today’s sales",
                money(stats(view.rows.filter((e) => e.date === day())).revenue),
              ),
            )
          : "") +
        card(
          alerts(true)
            .map((x) =>
              btn("go:detail:" + x.id, esc(nameOf(x)) + badge(x), "linkrow"),
            )
            .join("") || noData("All clear"),
        ) +
        `<form>${check("Low stock", "low", f.low)}${check("Out of stock", "out", f.out)}${check("Daily sales summary", "summary", f.summary)}${submit("Save")}</form>` +
        go("prefs", undefined, "settings", "btn plain")
      );
    case "help":
      return (
        `<img class="logo" src="assets/logo.webp" alt="MewaStock">` +
        [
          "Available stock equals purchases minus sales and adjustments.",
          "Profit is sales minus the weighted average cost of goods sold. Expenses are excluded.",
          "Record each purchase at its actual price. The average cost updates automatically.",
          "Each product keeps its unit after the first transaction.",
          "Shop data stays on this device. Uninstalling deletes it.",
        ]
          .map((s) => card(t(s)))
          .join("")
      );
  }
}
