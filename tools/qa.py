import sys, asyncio
from playwright.async_api import async_playwright
async def main(base, paths):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for rm in ["no-preference","reduce"]:
            ctx = await b.new_context(viewport={"width":1440,"height":900}, reduced_motion=rm)
            pg = await ctx.new_page(); errs=[]
            pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            for path in paths:
                await pg.goto(base+path, wait_until="networkidle"); await pg.wait_for_timeout(800)
            # CLS
            cls = await pg.evaluate("""new Promise(r=>{let s=0;new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) s+=e.value}).observe({type:'layout-shift',buffered:true});setTimeout(()=>r(s),500)})""")
            print(rm, "errors:", errs[:5], "CLS(last page):", round(cls,4))
            await ctx.close()
        # no-JS: content visible?
        ctx = await b.new_context(java_script_enabled=False, viewport={"width":1440,"height":900}); pg=await ctx.new_page()
        await pg.goto(base+"/"); op = await pg.evaluate("getComputedStyle(document.querySelector('.reveal')).opacity")
        print("no-JS reveal opacity:", op); await ctx.close(); await b.close()
asyncio.run(main(sys.argv[1], sys.argv[2:]))
