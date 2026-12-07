"""Foto del prodotto per il sito: schermate vere dell'app con dati d'esempio (LOCAL_DB=1).
Uso: python3 tools/photos.py <base_url> <cartella_uscita> '<passi JSON>'
Passi come tools/appflow.py; "photo" salva la vista (1440x900, scala 2) in WEBP tramite PNG."""
import sys, asyncio, json, os
from playwright.async_api import async_playwright
base, out, steps = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
os.makedirs(out, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        page = await ctx.new_page(); errs = []
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append(str(e)))
        await page.goto(base + "/app"); await page.wait_for_load_state("networkidle")
        await page.fill('input[type=email]', "test@azienda.it"); await page.click('button:has-text("Mandami il codice")')
        await page.fill('input[autocomplete=one-time-code]', "000000"); await page.click('button:has-text("Entra")')
        await page.wait_for_url("**/abbonati**"); await page.click('form:nth-of-type(2) button, .pick-reco button')
        await page.wait_for_url("**/app?**"); await page.wait_for_load_state("networkidle")
        for s in steps:
            k = s[0]
            if k == "goto": await page.goto(base + s[1]); await page.wait_for_load_state("networkidle")
            elif k == "fill": await page.fill(s[1], s[2])
            elif k == "select": await page.select_option(s[1], index=s[2])
            elif k == "click": await page.click(s[1])
            elif k == "wait": await page.wait_for_timeout(s[1])
            elif k == "waiturl": await page.wait_for_url(s[1], timeout=60000)
            elif k == "scroll": await page.evaluate(f"window.scrollTo(0,{s[1]})"); await page.wait_for_timeout(300)
            elif k == "photo":
                await page.wait_for_load_state("networkidle"); await page.wait_for_timeout(400)
                await page.screenshot(path=f"{out}/{s[1]}.png")
            elif k == "mphoto":
                await page.set_viewport_size({"width": 390, "height": 844}); await page.wait_for_timeout(400)
                await page.screenshot(path=f"{out}/{s[1]}.png"); await page.set_viewport_size({"width": 1440, "height": 900})
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
