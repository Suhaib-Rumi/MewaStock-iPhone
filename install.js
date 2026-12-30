let installPrompt, added = false;
const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const installed = () => added || navigator.standalone === true ||
  matchMedia("(display-mode: standalone)").matches;

// Safari exposes Add to Home Screen only in its own toolbar. A Web Share
// sheet opened with navigator.share() does not include this browser action.
function appleSteps() {
  const step = (n, title, hint, symbol) =>
    '<li><b>' + n + '</b><div><strong>' + t(title) + '</strong><small>' +
    t(hint) + '</small></div><span class="ios-symbol">' + symbol + '</span></li>';
  return '<ol class="ios-steps">' +
    step(1,"Tap Share in Safari","If it is hidden, tap ••• first.",icon("ios-share")) +
    step(2,"Add to Home Screen","Scroll down the Share menu and tap this option.",icon("ios-add")) +
    step(3,"Tap Add","Leave Open as Web App on if shown.",t("Add")) +
    '</ol><p class="ios-note">' + t("Open MewaStock from your Home Screen before setting up your shop.") +
    '</p><details><summary>' + t("Can't see Add to Home Screen?") +
    '</summary><p>' + t("Open the link in Safari. In Share, scroll to Edit Actions and enable Add to Home Screen.") +
    '</p></details>';
}
function installLabel() {
  const direct = installPrompt || typeof navigator.install === "function";
  const name = direct ? "Install MewaStock" : appleMobile ? "How to add to Home Screen" : "How to install MewaStock";
  return icon(direct ? "install" : "ios-add") + '<span>' + t(name) + '</span>' +
    (direct ? "" : icon("chevron-down"));
}
function installLink() {
  if (!webAuth || installed()) return "";
  return '<section class="install-panel"><button class="install-link" type="button" data-act="install-app" aria-expanded="false" aria-controls="install-guide">' +
    installLabel() + '</button><div id="install-guide" hidden></div></section>';
}
function showInstallGuide(button) {
  const guide = $("#install-guide");
  if (!guide || !button.isConnected) return;
  if (!guide.hidden) {
    guide.hidden = true;
    button.setAttribute("aria-expanded","false");
    return;
  }
  const android = /Android/.test(navigator.userAgent);
  guide.innerHTML = appleMobile ? appleSteps() :
    '<p>' + t(android ? "On Android, open the Chrome menu and tap Install app or Add to Home screen."
      : "Open this link on your phone to install it. On a computer, check the browser menu for Install app.") +
    '</p>' + (android ? "" : '<p class="app-url" dir="ltr">' + esc(new URL("./",location.href).href) + '</p>');
  guide.hidden = false;
  button.setAttribute("aria-expanded","true");
  button.closest(".install-panel").scrollIntoView({block:"nearest"});
}
if (webAuth) {
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    installPrompt = e;
    const button = $(".install-link");
    if (button && $("#install-guide").hidden) button.innerHTML = installLabel();
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    added = true;
    $(".install-panel")?.remove();
  });
  document.addEventListener("click", async e => {
    const action = e.target.closest("[data-act]")?.dataset.act;
    if (action !== "install-app" && action !== "share-app") return;
    if (action === "install-app") {
      const button = e.target.closest("[data-act]");
      if (!$("#install-guide")?.hidden) return showInstallGuide(button);
      try {
        if (installPrompt) {
          const prompt = installPrompt;
          installPrompt = null;
          await prompt.prompt();
          if (button.isConnected) button.innerHTML = installLabel();
          return;
        }
        if (typeof navigator.install === "function") {
          await navigator.install();
          added = true;
          $(".install-panel")?.remove();
          return;
        }
      } catch (error) {
        if (error.name === "AbortError") return;
      }
      return showInstallGuide(button);
    }
    const url = new URL("./",location.href).href;
    if (action === "share-app" && navigator.share) {
      try { await navigator.share({title:"MewaStock",url}); return; }
      catch (error) { if (error.name === "AbortError") return; }
    }
    dialog.innerHTML = "<h2>" + t("Share MewaStock") + "</h2>" +
      '<p dir="ltr" class="app-url">' + esc(url) + "</p>" + btn("close", t("Close"), "btn");
    dialog.showModal();
  });
  // Returning from the app switcher locks a real shop. Allow the platform
  // picker, native share sheet and Google account chooser to finish first.
  let background = 0, picker = false;
  document.addEventListener("click",e=>{
    if (e.target.matches('input[type=file], [data-act="share-app"]')) picker = true;
  },true);
  window.addEventListener("focus",()=>setTimeout(()=>{picker=false;},500));
  document.addEventListener("visibilitychange",()=>{
    if (document.hidden) {
      background = shop && !shop.profile.demo && !working && !picker &&
        !document.activeElement?.closest(".google-slot") ? Date.now() : 0;
    } else {
      if (background && (installed() || Date.now()-background > 30000)) window.lockShop();
      background = 0;
      picker = false;
    }
  });
  window.addEventListener("pageshow",event=>{ if(event.persisted) window.lockShop(); });
}
