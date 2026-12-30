// All sign-in methods open the same local shop. Email alone never grants access.
const nativeAuth = typeof window.DeviceLogin?.authenticate === "function";
const googleReady = nativeAuth ? window.DeviceLogin.googleReady() : webAuth?.googleEnabled;
let localPasskey;
function rememberAccess(owner) {
  localPasskey = webAuth?.passkeys && owner?.passkey;
  canUnlock = !!(localPasskey || (owner?.biometric && nativeAuth));
  hasGoogle = !!owner?.googleId && googleReady;
}
let canUnlock = false,
  hasGoogle = false,
  googleSetup = null,
  request = null;
async function refreshAccess() {
  const owner = await storage();
  if (owner && "reset" in owner) {
    delete owner.reset;
    await storage(owner);
  }
  rememberAccess(owner);
}
function checkField(input) {
  const value = input.value.trim(),
    name = input.name;
  const phone = /^\+?\d{7,15}$/.test(value.replaceAll(" ", ""));
  const email =
    /^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z]{2,63}$/i.test(
      value,
    ) &&
    value.length <= 254 &&
    !input.validity.typeMismatch;
  let message = "";
  if (input.required && !value) message = "Required";
  else if (name === "identity" && !phone && !email)
    message = /^[+ 0-9]+$/.test(value)
      ? "Enter a valid phone number"
      : "Enter a valid email address";
  else if (name === "email" && !email) message = "Enter a valid email address";
  else if (name === "phone" && !phone) message = "Enter a valid phone number";
  else if (
    name === "password" &&
    input.minLength === 8 &&
    input.value.length < 8
  )
    message = "Use at least 8 characters.";
  else if (
    name === "confirm" &&
    input.value !== input.form.elements.password.value
  )
    message = "Passwords do not match";
  setError(input, message);
  return !message;
}
function setError(input, message) {
  const label = input.closest(".field");
  if (!label) return;
  let note = label.querySelector(".field-error");
  if (!note) {
    note = document.createElement("small");
    note.className = "field-error";
    note.id = "error-" + input.name;
    note.setAttribute("role", "alert");
    input.setAttribute("aria-describedby", note.id);
    label.append(note);
  }
  label.classList.toggle("invalid", !!message);
  input.setAttribute("aria-invalid", String(!!message));
  note.textContent = t(message);
}
function validateAccount(form) {
  if (!form.noValidate) return true;
  const invalid = [...form.querySelectorAll("input")].filter(
    (x) => !checkField(x),
  );
  if (invalid.length) invalid[0].focus();
  return !invalid.length;
}
app.addEventListener("focusout", (e) => {
  const el = e.target;
  if (el.matches("input") && el.form?.noValidate && el.value) checkField(el);
});
app.addEventListener("input", (e) => {
  const el = e.target;
  if (el.matches("input") && el.form?.noValidate) {
    if (el.hasAttribute("aria-invalid")) checkField(el);
    const confirm = el.form.elements.confirm;
    if (el.name === "password" && confirm?.value) checkField(confirm);
  }
});
function googleButton() {
  if (!googleReady) return "";
  const button = btn(
    "google",
    `<b class="google-g">G</b>${t("Sign in with Google")}`,
    "btn outline google",
  );
  return webAuth ? '<div class="google-slot">' + button + '</div>' : button;
}
function unlockButton() {
  return btn("unlock", icon("fingerprint") + t(webAuth ? "Unlock with passkey" : "Biometric login"), "btn");
}
function signInSettings() {
  return (
    (webAuth?.passkeys
      ? btn("biometric", icon("fingerprint") + t(shop.passkey ? "Turn off passkey" : "Set up Face ID or fingerprint"), "linkrow access")
      : nativeAuth
      ? btn(
          "biometric",
          icon("fingerprint") +
            t(
              shop.biometric
                ? "Turn off biometric login"
                : "Set up biometric login",
            ),
          "linkrow access",
        )
      : "") +
    (webAuth && googleReady && !shop.googleId
      ? '<div class="connect-google"><span>' + t("Connect Google") + '</span>' + googleButton() + '</div>'
      : googleReady
      ? btn(
          "google",
          `<b class="google-g">G</b>` +
            t(shop.googleId ? "Disconnect Google" : "Connect Google"),
          "linkrow access",
        )
      : "")
  );
}
function passwordHelp() {
  return (
    `<p>${t(canUnlock || hasGoogle ? "Sign in first. Then open Settings to change your password." : "Use your linked sign-in method to reset your password. None is set up on this device.")}</p>` +
    (canUnlock ? unlockButton() : "") +
    (hasGoogle ? googleButton() : "") +
    go("login", "Back to login", "arrow-left", "btn plain")
  );
}
function deviceRequest(action) {
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      request = null;
      reject(Error("Try again"));
    }, 120000);
    request = {
      id,
      finish: (data) => {
        clearTimeout(timer);
        resolve(data);
      },
    };
    window.DeviceLogin.authenticate(
      action,
      id,
      t("Biometric login"),
      t("Cancel"),
    );
  });
}
window.deviceReply = (id, data) => {
  if (request?.id !== id) return;
  request.finish(data);
  request = null;
};
async function access(action, credential) {
  if (action === "google" && !googleReady) {
    toast("Google sign-in needs setup");
    return;
  }
  if (shop?.profile.demo || working) return;
  working = true;
  try {
    const settings = !!shop;
    const forgotten = screen === "forgot";
    if (webAuth && action === "unlock") {
      valid(localPasskey && canUnlock && !settings);
      await webAuth.unlock(localPasskey);
    }
    const owner = settings ? structuredClone(shop) : await storage();
    if (action === "google" && settings && shop.googleId) {
      delete owner.googleId;
    } else if (action === "google") {
      if (webAuth && !credential) {
        webAuth.mountGoogle();
        toast("Connect to the internet for Google sign-in");
        return;
      }
      const result = webAuth ? await webAuth.identity(credential) : await deviceRequest("google");
      if (!result.sub || !result.email) throw Error("Try again");
      if (!owner) {
        googleSetup = { sub: result.sub, email: result.email };
        navigate("register");
        return;
      }
      if (settings) {
        valid(
          result.email.toLowerCase() === owner.profile.email.toLowerCase(),
          "Choose your shop email",
        );
        owner.googleId = result.sub;
      } else
        valid(
          result.sub === owner.googleId,
          "Connect Google in Settings first",
        );
    } else if (action === "biometric" && settings) {
      if (webAuth) {
        if (owner.passkey) delete owner.passkey;
        else owner.passkey = await webAuth.enroll(owner.profile);
      } else if (owner.biometric) {
        delete owner.biometric;
        window.DeviceLogin.clearBiometric();
      } else {
        const result = await deviceRequest("enroll");
        valid(result.token, "Check your phone’s biometric settings");
        owner.biometric = await digest(result.token);
      }
    } else if (webAuth) {
      valid(action === "unlock" && owner?.passkey?.id === localPasskey.id &&
        owner.passkey.key === localPasskey.key);
    } else {
      valid(owner?.biometric && canUnlock);
      const result = await deviceRequest("unlock");
      valid(
        result.token && (await matches(result.token, owner.biometric)),
        "Try again",
      );
    }
    if (settings) {
      await commit(owner);
      await refreshAccess();
      render();
      toast("Changes saved");
    } else {
      shop = owner;
      navigate("home");
      if (forgotten) {
        navigate("profile");
        navigate("resetPassword");
      }
    }
  } catch (error) {
    toast(webAuth && action !== "google" ? "Passkey unavailable or cancelled. Use your password." :
      translations.has(error.message) ? error.message : "Try again");
  } finally {
    working = false;
  }
}

window.lockShop = () => {
  if (!shop || shop.profile.demo || request) return;
  // Reload the trusted start page to remove any pending navigation, data and callbacks.
  location.reload();
};
