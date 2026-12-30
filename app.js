function warning(action) {
  const [msg, title] = {
    delete: [
      "Delete this product? Past transactions will stay in reports.",
      "Delete product",
    ],
    logout: ["Log out of this shop?", "Log out"],
  }[action];
  dialog.innerHTML =
    `<h2>${t(msg)}</h2>` +
    btn("confirm:" + action, t(title)) +
    btn("close", t("Cancel"), "btn plain");
  dialog.showModal();
}
document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-act]");
  if (!button || working) return;
  const [action, key, value] = button.dataset.act.split(":");
  switch (action) {
    case "go":
      navigate(key, value);
      break;
    case "demo":
      shop = sampleShop();
      navigate("home");
      break;
    case "biometric":
    case "unlock":
    case "google":
      await access(action);
      break;
    case "eye": {
      const input = button.previousElementSibling;
      input.type = input.type === "password" ? "text" : "password";
      button.innerHTML = icon(input.type === "password" ? "eye" : "eye-off");
      break;
    }
    case "back":
      back();
      break;
    case "period":
      period = key;
      render();
      break;
    case "step":
      changeCount(key);
      break;
    case "pdf":
      await downloadReport();
      break;
    case "close":
      dialog.close();
      break;
    case "delete":
    case "logout":
      warning(action);
      break;
    case "confirm":
      dialog.close();
      if (key === "logout") {
        shop = view = saved = null;
        period = "Monthly";
        end = day();
        navigate("login");
      } else {
        const copy = structuredClone(shop);
        const p = copy.products.find((p) => p.id === id);
        p.deleted = day();
        try {
          await commit(copy);
          navigate("inventory");
          toast("Changes saved");
        } catch {
          toast("Could not save. Check device storage.");
        }
      }
  }
});
document.addEventListener("input", (e) => {
  const f = e.target;
  if (screen === "inventory")
    $("#list").innerHTML = productList(
      $("[name=query]").value,
      $("[name=category]").value,
    );
  if ($("form.simple")) refreshForm(f.name);
  else if (screen === "adjust" && f.name === "qty") {
    const p = current();
    $("#preview").innerHTML = pair(
      "Remaining",
      amount(round(p.stock - Number(f.value)), p.unit),
    );
  }
  if ($(".error[role]")) $(".error[role]").textContent = "";
});
document.addEventListener("change", async (e) => {
  const f = e.target,
    v = f.value;
  if (f.name === "language") {
    lang = localStorage.language = v;
    const data = $("form") ? new FormData($("form")) : null;
    render();
    if (data)
      for (const [k, val] of data) {
        const input = $("form").elements.namedItem(k);
        if (input) input.value = val;
      }
  }
  if (f.name === "dark") {
    localStorage.theme = f.checked ? "dark" : "light";
    render();
  }
  if (f.name === "end" && v && v <= day()) {
    end = v;
    render();
  }
  if (f.name === "category" && $("#newCategory")) {
    $("#newCategory").hidden = v !== "new";
    $("[name=custom]").required = v === "new";
    if (!photo) $(".upload img").src = picture({ category: +v });
  }
  if (f.name === "id") {
    id = +v;
    render();
  }
  if ($(".filters")) {
    const from = $("[name=from]"),
      to = $("[name=to]");
    if (f.name === "range") {
      to.value = day();
      from.value = startDate(v, to.value);
    }
    $("#rows").innerHTML = entries(
      filteredRows(+$("[name=filter]").value, from.value, to.value),
      true,
    );
  }
  if (f.name === "photo" && f.files.length) {
    const saveButton = $("button[type=submit]");
    saveButton.disabled = true;
    try {
      const bitmap = await createImageBitmap(f.files[0]);
      const c = document.createElement("canvas");
      const size = Math.min(bitmap.width, bitmap.height);
      c.width = c.height = Math.min(size, 640);
      c.getContext("2d").drawImage(
        bitmap,
        (bitmap.width - size) / 2,
        (bitmap.height - size) / 2,
        size,
        size,
        0,
        0,
        c.width,
        c.height,
      );
      bitmap.close();
      if (f.isConnected)
        photo = $(".upload img").src = c.toDataURL("image/jpeg", 0.84);
    } catch {
      toast("Check your details and try again");
    } finally {
      saveButton.disabled = false;
    }
  }
});
function valid(condition, msg = "Check your details and try again") {
  if (!condition) throw Error(msg);
}
async function account(data) {
  const existing = await storage();
  if (screen === "register") {
    valid(!existing, "This device already has an owner");
    const { password, confirm, ...profile } = data;
    const owner = newShop(profile);
    owner.password = await digest(password);
    if (googleSetup) {
      valid(
        profile.email.toLowerCase() === googleSetup.email.toLowerCase(),
        "Choose your shop email",
      );
      owner.googleId = googleSetup.sub;
    }
    await commit(owner);
    navigate("home");
  } else if (screen === "login") {
    const p = existing?.profile;
    valid(
      p &&
        (p.email.toLowerCase() === data.identity.toLowerCase() ||
          p.phone.replaceAll(" ", "") === data.identity.replaceAll(" ", "")) &&
        (await matches(data.password, existing.password)),
    );
    shop = existing;
    navigate("home");
  }
}
function updateProduct(copy, d) {
  const old = screen === "edit" ? copy.products.find((p) => p.id === id) : null,
    key = old ? old.id : copy.products.length + 1;
  const unit = d.unit || old?.unit;
  const step = units.indexOf(unit) > 1 ? 1 : 0.001;
  valid(
    step !== 1 || (Number.isInteger(+d.min) && Number.isInteger(+d.qty || 0)),
    "Check the quantity and date",
  );
  let category = +d.category;
  if (d.category === "new") {
    copy.categories.push(d.custom);
    category = copy.categories.length + 9;
  }
  const product = {
    id: key,
    category,
    name:
      old && !old.name && d.name === nameOf(old) && old.category === category
        ? undefined
        : d.name,
    description: d.description,
    unit,
    price: +d.price,
    cost: +d.cost,
    min: +d.min,
    photo,
  };
  if (old) Object.assign(old, product);
  else {
    copy.products.push(product);
    if (+d.qty)
      copy.entries.push({
        id: key,
        kind: "buy",
        qty: +d.qty,
        price: product.cost,
        date: day(),
      });
  }
  return key;
}
async function processForm(d) {
  if (d.confirm !== undefined)
    valid(d.confirm === d.password, "Passwords do not match");
  if (d.phone) valid(/^\+?\d{7,15}$/.test(d.phone.replaceAll(" ", "")));
  if (!shop) return account(d);
  const copy = structuredClone(shop);
  if (screen === "edit" || screen === "add") {
    const key = updateProduct(copy, d);
    await commit(copy);
    navigate("inventory");
    if (!d.qty) navigate("detail", key);
  } else if (forms[screen]) {
    const p = current();
    valid(
      units.indexOf(p.unit) < 2 || Number.isInteger(+d.qty),
      "Check the quantity and date",
    );
    const row = {
      id,
      kind: forms[screen],
      date: d.date,
      qty: +d.qty,
      price:
        screen === "sale"
          ? +d.total / +d.qty
          : screen === "purchase"
            ? +d.cost
            : 0,
      reason: d.reason,
      notes: d.notes,
    };
    copy.entries.push(row);
    const nextView = ledger(copy);
    const e = nextView.rows.find((x) => x.id === id && x.date === row.date);
    if (row.kind === "buy")
      Object.assign(
        copy.products.find((x) => x.id === id),
        { cost: row.price, price: +d.price },
      );
    await commit(copy);
    saved = { page: screen, e, p: e.p };
    navigate("success", id, true);
    return;
  } else {
    if (screen === "password" || screen === "resetPassword") {
      if (screen === "password" && !(await matches(d.current, shop.password))) {
        setError($("[name=current]"), "Wrong password");
        return;
      }
      copy.password = await digest(d.password);
    } else if (screen === "prefs" || screen === "notifications") {
      for (const key of screen === "prefs"
        ? ["alerts", "equal"]
        : ["low", "out", "summary"])
        copy.prefs[key] = !!d[key];
      if (screen === "prefs")
        for (const p of copy.products) if (!p.deleted) p.min = +d["min" + p.id];
    } else {
      if (d.email && d.email.toLowerCase() !== shop.profile.email.toLowerCase())
        delete copy.googleId;
      Object.assign(copy.profile, d);
    }
    await commit(copy);
    back();
  }
  toast("Changes saved");
}
app.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (working) return;
  if (!validateAccount(event.target)) return;
  working = true;
  const form = event.target,
    button = form.querySelector("[type=submit]");
  button.disabled = true;
  try {
    let d = Object.fromEntries(new FormData(form));
    for (const k in d)
      if (
        typeof d[k] === "string" &&
        !["password", "confirm", "current"].includes(k)
      ) {
        d[k] = d[k].trim();
        valid(
          d[k] || !form.elements.namedItem(k)?.required,
          "Please fill in all required fields",
        );
      }
    await processForm(d);
  } catch (error) {
    const msg = error.message;
    $(".error[role]").textContent =
      t(translations.has(msg) ? msg : "Could not save. Check device storage.") +
      (msg === "Not enough stock"
        ? " · " + t("Check the quantity and date")
        : "");
  } finally {
    button.disabled = false;
    working = false;
  }
});
openDatabase()
  .then(async (data) => {
    db = data;
    await refreshAccess();
    render();
  })
  .catch(() => {
    render();
    toast("Could not save. Check device storage.");
  });
