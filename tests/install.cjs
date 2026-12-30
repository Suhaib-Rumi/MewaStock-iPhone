// Chrome emulation tests the site's rendering and event handling, not Safari's menus.
const { chromium, devices } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const root = "https://suhaib-rumi.github.io/MewaStock-iPhone/";
const live = process.argv.includes("--live");
(async () => {
  const browser = await chromium.launch({channel:"chrome",headless:true});
  try {
    for (const [model, mode] of [["iPhone X","safari"],["iPhone 12","safari"],["iPhone 12","standalone"],["Pixel 5","prompt"],["Pixel 5","direct"]]) {
      const device = devices[model];
      assert(device);
      const page = await browser.newPage({...device,deviceScaleFactor:1,serviceWorkers:"block"});
      const errors=[];
      page.on("pageerror", e=>errors.push(e.message));
      page.setDefaultTimeout(10000);
      if (!live) await page.route(root+"**", route=>{
        const name = route.request().url().slice(root.length) || "index.html";
        const file = path.resolve("app",name);
        return file.startsWith(path.resolve("app")+path.sep) ? route.fulfill({path:file}) : route.abort();
      });
      await page.route("https://accounts.google.com/**",r=>r.abort());
      await page.addInitScript(mode=>{
        Object.defineProperty(navigator,"standalone",{value:mode==="standalone"});
        Object.defineProperty(navigator,"install",{value:mode==="direct"?
          async()=>{window.called=true}:undefined});
        window.addEventListener("beforeinstallprompt",e=>{
          if(e.isTrusted){e.preventDefault();e.stopImmediatePropagation()}
        });
      },mode);
      const res = await page.goto(root,{waitUntil:"domcontentloaded"});
      assert.equal(res.status(),200);
      await page.waitForSelector(".login");
      const button=page.locator(".install-link");
      if(mode==="standalone") assert.equal(await button.count(),0);
      if(mode==="safari"){
        for(const lang of ["en","ur","ps"]){
          await page.selectOption("[name=language]",lang);
          assert(await button.isVisible());
          assert((await button.boundingBox()).y<device.viewport.height/2);
          await button.click();
          const guide=page.locator("#install-guide");
          await guide.waitFor();
          assert.equal(await guide.locator("li").count(),3);
          assert.doesNotMatch(await guide.innerText(),/Android/);
          assert.equal(await page.locator("dialog[open]").count(),0);
          assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
          if(process.env.SCREENSHOTS && model==="iPhone X") await page.screenshot({path:path.join(process.env.SCREENSHOTS,lang+"-guide.png")});
          await guide.locator("summary").click();
          await guide.locator("details[open] p").waitFor();
          await button.click();
          assert(await guide.isHidden());
        }
      }
      if(mode==="prompt"||mode==="direct"){
        if(mode==="prompt")await page.evaluate(()=>{
          const e=new Event("beforeinstallprompt",{cancelable:true});
          e.prompt=async()=>{window.called=true};
          window.dispatchEvent(e);
        });
        await button.click();
        assert(await page.evaluate(()=>window.called));
        if(mode==="prompt") await page.evaluate(()=>window.dispatchEvent(new Event("appinstalled")));
        assert.equal(await button.count(),0);
      }
      assert.deepEqual(errors,[]);
      console.log(model,mode,"passed");
      await page.close();
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
