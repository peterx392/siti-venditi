import sys, asyncio, json
from playwright.async_api import async_playwright
base = sys.argv[1]; name = sys.argv[2]; steps = json.loads(sys.argv[3])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":1440,"height":900}, accept_downloads=True)
        page = await ctx.new_page()
        errs=[]
        page.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
        page.on("pageerror", lambda e: errs.append(str(e)))
        await page.goto(base+"/app"); await page.wait_for_load_state("networkidle")
        await page.fill('input[type=email]', "test@azienda.it"); await page.click('button:has-text("Mandami il codice")')
        await page.fill('input[autocomplete=one-time-code]', "000000"); await page.click('button:has-text("Entra")')
        await page.wait_for_url("**/abbonati**"); await page.screenshot(path=f"/home/claude/shots/{name}-abbonati.png", full_page=True)
        await page.click('form:nth-of-type(2) button, .pick-reco button'); await page.wait_for_url("**/app?**"); await page.wait_for_load_state("networkidle")
        await page.screenshot(path=f"/home/claude/shots/{name}-app-0.png", full_page=True)
        for i,s in enumerate(steps):
            kind=s[0]
            if kind=="goto": await page.goto(base+s[1]); await page.wait_for_load_state("networkidle")
            elif kind=="fill": await page.fill(s[1], s[2])
            elif kind=="click": await page.click(s[1])
            elif kind=="wait": await page.wait_for_timeout(s[1])
            elif kind=="waiturl": await page.wait_for_url(s[1], timeout=30000)
            elif kind=="select": await page.select_option(s[1], index=s[2])
            elif kind=="shot":
                await page.wait_for_load_state("networkidle"); await page.screenshot(path=f"/home/claude/shots/{name}-{s[1]}.png", full_page=True)
            elif kind=="vshot":
                await page.wait_for_load_state("networkidle"); await page.screenshot(path=f"/home/claude/shots/{name}-{s[1]}.png")
            elif kind=="mshot":
                await page.set_viewport_size({"width":390,"height":844}); await page.wait_for_timeout(300)
                await page.screenshot(path=f"/home/claude/shots/{name}-{s[1]}.png", full_page=True); await page.set_viewport_size({"width":1440,"height":900})
            elif kind=="download":
                async with page.expect_download() as d: await page.click(s[1])
                dl = await d.value; path=f"/tmp/{name}-dl-{i}"; await dl.save_as(path); print("download", open(path,encoding='utf-8',errors='replace').read()[:400])
            elif kind=="text": print("TEXT", (await page.inner_text(s[1]))[:600])
        print("errors:", errs[:8])
        await b.close()
asyncio.run(main())
