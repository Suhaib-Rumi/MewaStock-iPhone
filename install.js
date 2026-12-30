let installPrompt;
const installed = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
function installLink() {
  return webAuth && !installed() ? btn("install-app",t("Install MewaStock"),"text install-link") : "";
}
if (webAuth) {
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    installPrompt = e;
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    $(".install-link")?.remove();
  });
  document.addEventListener("click", async e => {
    const action = e.target.closest("[data-act]")?.dataset.act;
    if (action !== "install-app" && action !== "share-app") return;
    if (action === "install-app" && installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      try { await prompt.prompt(); return; } catch {}
    }
    const url = new URL("./",location.href).href;
    if (action === "share-app" && navigator.share) {
      try { await navigator.share({title:"MewaStock",url}); return; }
      catch (error) { if (error.name === "AbortError") return; }
    }
    const instructions = action === "install-app"
      ? "<p>" + t("On iPhone, open in Safari. Tap Share, then Add to Home Screen.") + "</p><p>" +
        t("On Android, open the Chrome menu and tap Install app or Add to Home screen.") + "</p><p>" +
        t("Open the installed app before setting up your shop. Stock stays on this device.") + "</p>"
      : '<p dir="ltr" class="app-url">' + esc(url) + "</p>";
    dialog.innerHTML = "<h2>" + t(action === "install-app" ? "Install MewaStock" : "Share MewaStock") + "</h2>" +
      instructions + btn("close", t("Close"), "btn");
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
