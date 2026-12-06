import sys, asyncio
from playwright.async_api import async_playwright
async def main(base, name, paths):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for w,h,tag in [(1440,900,"d"),(390,844,"m")]:
            pg = await b.new_page(viewport={"width":w,"height":h})
            for path in paths:
                await pg.goto(base+path, wait_until="networkidle")
                h = await pg.evaluate("document.body.scrollHeight")
                for y in range(0, h, 500):
                    await pg.evaluate(f"window.scrollTo(0,{y})"); await pg.wait_for_timeout(60)
                await pg.evaluate("window.scrollTo(0,0)")
                await pg.wait_for_timeout(2600)
                fn=f"/home/claude/shots/{name}-{tag}-{path.strip('/').replace('/','_') or 'home'}.png"
                await pg.screenshot(path=fn, full_page=True)
                print(fn)
            await pg.close()
        await b.close()
asyncio.run(main(sys.argv[1], sys.argv[2], sys.argv[3:]))
