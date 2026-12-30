// Run in an isolated Chromium profile with Playwright Core and Chrome installed.
// All sample shop data and virtual credentials are discarded when the test ends.
const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const url = "https://suhaib-rumi.github.io/MewaStock-iPhone/";
const live = process.argv.includes("--live");
(async () => {
  const browser = await chromium.launch({channel:"chrome",headless:true});
  try {
    const context = await browser.newContext({viewport:{width:375,height:812}});
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e=>errors.push(e.message));
    page.on("console", m=>{
      if (m.text().includes("GSI_LOGGER")) console.log(m.text().slice(0,190));
    });
    page.setDefaultTimeout(12000);
    const cdp = await context.newCDPSession(page);
    await cdp.send("WebAuthn.enable");
    const {authenticatorId} = await cdp.send("WebAuthn.addVirtualAuthenticator", {options:{
      protocol:"ctap2",transport:"internal",hasResidentKey:true,hasUserVerification:true,
      isUserVerified:true,automaticPresenceSimulation:true
    }});
    const click = action=>page.locator('[data-act="'+action+'"]').first().click();
    const form = async data=>{
      for (const [name,value] of Object.entries(data)) await page.fill('[name="'+name+'"]',value);
      await page.click("[type=submit]");
      await page.waitForSelector(".quick");
    };
    const logout = async ()=>{
      if (!await page.locator("[data-act=logout]").count()) await click("go:profile");
      await click("logout");
      await click("confirm:logout");
      await page.waitForSelector(".login");
    };
    if (!live) {
      await context.route(url+"**", route=>{
        const name = route.request().url().slice(url.length) || "index.html";
        const file = path.resolve("app",name);
        if(!file.startsWith(path.resolve("app")+path.sep)||!fs.existsSync(file)) return route.abort();
        return route.fulfill({path:file});
      });
      await context.route("https://accounts.google.com/**",route=>route.abort());
    }
    const res = await page.goto(url,{waitUntil:"domcontentloaded"});
    assert.equal(res.status(),200);
    await page.waitForSelector(".login");
    await click("install-app");
    await page.waitForSelector("dialog[open]");
    await click("close");
    if(live){
      await page.waitForSelector(".google-slot iframe",{timeout:30000});
      const child = page.frames().find(f=>f.url().startsWith("https://accounts.google.com/gsi/button"));
      assert(child);
      await child.getByRole("button").first().waitFor({timeout:20000});
      const popup = page.waitForEvent("popup",{timeout:20000});
      await child.getByRole("button").first().click();
      const chooser = await popup;
      await chooser.waitForURL("https://accounts.google.com/**",{timeout:25000});
      await chooser.waitForLoadState("domcontentloaded");
      const info = await chooser.locator("body").innerText({timeout:15000});
      console.log("Google login window",new URL(chooser.url()).pathname,info.slice(0,105));
      assert.doesNotMatch(info,/Access blocked|invalid_client|origin_mismatch|Error 400|not authorized/i);
      await chooser.close();
      await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,null,{timeout:45000});
      await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
      console.log("Offline worker installed");
    }
    await click("go:register:0");
    const email="tester@example.com",password="example-test-password";
    await form({owner:"Example",shop:"Example Nuts",phone:"03001111111",email,password,confirm:password});
    await click("go:profile");
    await click("biometric");
    await page.getByText("Turn off passkey",{exact:true}).waitFor();
    console.log("Passkey enrollment verified");
    await logout();
    await cdp.send("WebAuthn.setUserVerified",{authenticatorId,isUserVerified:false});
    await click("unlock");
    await page.waitForSelector("#toast:not(:empty)");
    assert(await page.locator(".login").isVisible());
    console.log("Unverified authenticator was rejected");
    await cdp.send("WebAuthn.setUserVerified",{authenticatorId,isUserVerified:true});
    if(live) await context.setOffline(true);
    await page.reload({waitUntil:"domcontentloaded"});
    await click("unlock");
    await page.waitForSelector(".quick");
    console.log("Passkey login after reload passed, offline =",live);
    await click("go:profile");
    await click("biometric");
    await page.getByText("Set up Face ID or fingerprint",{exact:true}).waitFor();
    await logout();
    assert.equal(await page.locator("[data-act=unlock]").count(),0);
    await form({identity:email,password});
    await logout();
    for(const lang of ["ur","ps","en"]){
      await page.selectOption("[name=language]",lang);
      assert.equal(await page.locator("html").getAttribute("dir"),lang==="en"?"ltr":"rtl");
      assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    }
    assert.deepEqual(errors,[]);
    console.log("Password fallback, sign out and languages passed");
  }finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
