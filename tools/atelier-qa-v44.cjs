/* HSK Panda Atelier V44 browser quality gate.
 * Runs against the exact repository files on a local HTTP server.
 * Requires Node 22+, playwright-core and Chrome/Chromium.
 */
const fs=require("fs");
const cp=require("child_process");
const {chromium}=require("playwright-core");
const BASE="http://127.0.0.1:8765";
const views=[1440,1024,768,390,320];
const routes=["home","tutor","vocab","roadmap","flashcards","settings","account","pro","checkout"];
const outDir="artifacts/atelier-v44";
fs.mkdirSync(outDir,{recursive:true});
const server=cp.spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
async function delay(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
async function run(){
 let browser;
 try{
  const browserPath=["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(fs.existsSync);
  if(!browserPath)throw new Error("No Chrome/Chromium executable found");
  browser=await chromium.launch({headless:true,executablePath:browserPath,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const reports=[],fails=[];
  await delay(350);
  for(const width of views){
   const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1});
   const page=await context.newPage();
   await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
   await page.route(/supabase\.co/,r=>r.abort());
   const pageErrors=[];
   page.on("pageerror",e=>pageErrors.push(e.message));
   for(const route of routes){
    const label=width+"-"+route;
    try{
     await page.goto(BASE+"/#"+route,{waitUntil:"domcontentloaded",timeout:18000});
     await page.waitForSelector(".app-shell .container",{timeout:15000});
     await delay(120);
     const result=await page.evaluate(()=>{
      const target=document.querySelector(".app-shell .container");
      const heading=target?.querySelector("h1,h2");
      const preview=document.querySelector(".sidebar .brand-logo img");
      const topbar=document.querySelector(".topbar");
      const navItems=Array.from(document.querySelectorAll(".sidebar .nav-item[data-to]"),n=>n.dataset.to);
      const side=document.querySelector(".sidebar");
      const style=topbar?getComputedStyle(topbar):null;
      const r=target?.getBoundingClientRect();
      return {
       title:heading?.textContent.trim().slice(0,85)||"",
       width:window.innerWidth,contentWidth:r?.width||0,
       scrollWidth:document.documentElement.scrollWidth,
       imageLoaded:preview?preview.complete&&preview.naturalWidth>0:null,
       navCount:navItems.length,navItems,
       headerPresent:!!topbar,
       headerHeight:topbar?Math.round(topbar.getBoundingClientRect().height):0,
       topBackground:style?.backgroundColor||"",
       sidebarVisible:side?getComputedStyle(side).display!=="none":false,
       buttons:target?.querySelectorAll("button").length||0,
       hasInputs:!!target?.querySelector("input")
      };
     });
     const flags=[];
     if(result.scrollWidth>width+3)flags.push("horizontal-overflow:"+result.scrollWidth);
     if(result.contentWidth<width*.48)flags.push("too-narrow-content");
     const expectedNav=["home","roadmap","vocab","discover","pro","flashcards","listening","grammar","exam","games","leaderboard","settings","progress","account"];
     if(result.navCount!==expectedNav.length||expectedNav.some(route=>!result.navItems.includes(route)))flags.push("missing-navigation");
     if(route==="home"&&result.imageLoaded!==true)flags.push("missing-mascot-art");
     if(!result.headerPresent)flags.push("no-topbar");
     if(!result.title)flags.push("no-page-heading");
     if(flags.length)fails.push({label,flags});
     reports.push({label,pass:flags.length===0,...result,flags});
     if(["home","tutor","settings","flashcards","vocab","pro"].includes(route)){
      await page.screenshot({path:outDir+"/"+label+".png",fullPage:route!=="home",animations:"disabled"});
     }
    }catch(e){fails.push({label,error:e.message});reports.push({label,pass:false,error:e.message});}
   }
   if(width===1440){
    // The tutor was intentionally removed in V8.11. Verify the redirect,
    // and the current global search dialog rather than deleted tutor inputs.
    await page.goto(BASE+"/#tutor");
    await page.locator('main[data-view="home"]').waitFor({timeout:12000});
    if(await page.locator('[data-to="tutor"]').count()!==0)fails.push({label:"removed-tutor",error:"Deleted tutor still visible"});
    await page.goto(BASE+"/#home");
    await page.locator(".topbar-search").click();
    await page.locator("#duckSearchDialog[open]").waitFor({timeout:12000});
    await page.locator("#duckGlobalQuery").fill("你好");
    if(await page.locator("#duckGlobalQuery").inputValue()!=="你好")fails.push({label:"functional-topbar-search",error:"Global search input not editable"});
   }
   await context.close();
  }
  fs.writeFileSync(outDir+"/report.json",JSON.stringify({checkedAt:new Date().toISOString(),reports,fails,pageErrorsAllowed:"Third-party billing network may be unavailable in CI"},null,2));
  console.log("ATELIER V44 AUDIT",reports.length,"route/view combinations; failures",fails.length);
  for(const f of fails)console.log("FAIL",JSON.stringify(f));
  if(fails.length)process.exitCode=2;
 }finally{
  if(browser)await browser.close();
  server.kill("SIGTERM");
 }
}
run().catch(e=>{server.kill("SIGTERM");console.error(e);process.exitCode=1;});
