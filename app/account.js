// One owner record in IndexedDB. Commit the complete change before replacing the view.
function openDatabase() {
  return new Promise((resolve, reject) => {
    let r = indexedDB.open("MewaStock", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("data");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
function storage(data) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("data", data ? "readwrite" : "readonly");
    const store = tx.objectStore("data");
    const req = data ? store.put(data, "owner") : store.get("owner");
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => reject(Error("Could not save. Check device storage."));
  });
}
async function commit(data) {
  if (!data.profile.demo) await storage(data);
  shop = data;
  canUnlock = !!shop.biometric && nativeAuth;
  hasGoogle = !!shop.googleId && googleReady;
}
async function digest(password, salt = crypto.randomUUID()) {
  let bytes = (s) => new TextEncoder().encode(s);
  const key = await crypto.subtle.importKey(
    "raw",
    bytes(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: bytes(salt), iterations: 600000 },
    key,
    256,
  );
  return { salt, hash: btoa(String.fromCharCode(...new Uint8Array(hash))) };
}
async function matches(value, record) {
  return record && (await digest(value, record.salt)).hash === record.hash;
}
function profileFields(p = {}) {
  return (
    field(
      "Owner name",
      "owner",
      p.owner,
      "text",
      'maxlength="60"',
      "user-round",
    ) +
    field("Shop name", "shop", p.shop, "text", 'maxlength="80"', "store") +
    field(
      "Phone number",
      "phone",
      p.phone,
      "tel",
      'pattern="[0-9+ ]{7,20}"',
      "phone",
    ) +
    field("Email", "email", p.email, "email", "", "mail")
  );
}
const passwords = () =>
  field(
    "New password",
    "password",
    "",
    "password",
    'minlength="8" autocomplete="new-password"',
    "lock-keyhole",
  ) +
  field(
    "Confirm password",
    "confirm",
    "",
    "password",
    'autocomplete="new-password"',
    "lock-keyhole",
  );
function auth() {
  let title = "Welcome back",
    sub = "Log in to manage your shop.",
    body = "";
  if (screen === "login") {
    body =
      (canUnlock
        ? unlockButton() + '<div class="divider">' + t("or") + "</div>"
        : "") +
      field(
        "Email or phone number",
        "identity",
        "",
        "text",
        'autocomplete="username" autocapitalize="none" autocorrect="off"',
        "user-round",
        "Enter email or phone",
      ) +
      field(
        "Password",
        "password",
        "",
        "password",
        'autocomplete="current-password"',
        "lock-keyhole",
        "Enter password",
      ) +
      go("forgot", "Forgot password?", "", "text forgot") +
      submit("Log in", "arrow-right") +
      googleButton() +
      '<p class="center join">' +
      t("New here?") +
      " " +
      go("register", "Set up your shop", "", "text") +
      "</p>" +
      btn(
        "demo",
        icon("store") + t("Explore demo shop"),
        "btn plain demo-link",
      );
  } else if (screen === "register") {
    title = "Set up your shop";
    sub = "Use at least 8 characters.";
    body =
      profileFields(googleSetup || {}) +
      passwords() +
      submit("Create my shop") +
      go("login", "Back to login", "arrow-left", "btn plain");
  } else {
    title = "Forgot password?";
    sub = "";
    body = passwordHelp();
  }
  return `<main class="auth ${screen}"><div class="cover">${logo}<div class="slogan">${lang === "en" ? "Har Dana,<br> <em>Hisaab Mein.</em>" : t("Har Dana, Hisaab Mein.")}</div></div><div class="authBody">${language()}<form novalidate><h1>${t(title)}</h1><p>${t(sub)}</p>${body}</form></div></main>`;
}
