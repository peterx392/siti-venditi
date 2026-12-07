# Cattura pagine dell app come HTML autonomo con stili calcolati inline (per html_to_figma). Uso: python3 tools/figma_capture.py http://localhost:3100 prima '[["/app","panoramica"]]'
import sys, asyncio, json, re
from playwright.async_api import async_playwright
base=sys.argv[1]; tag=sys.argv[2]; pages=json.loads(sys.argv[3])  # [[path, name]]
PROPS="""display position top right bottom left width height min-width max-width min-height margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left
flex-direction flex-wrap justify-content align-items align-self flex-grow flex-shrink flex-basis gap row-gap column-gap grid-template-columns grid-template-rows grid-column grid-row
background-color background-image color font-family font-size font-weight font-style line-height letter-spacing text-align text-decoration-line text-transform white-space
border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style border-top-color border-right-color border-bottom-color border-left-color
border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius box-shadow opacity overflow-x overflow-y box-sizing fill stroke list-style-type vertical-align z-index""".split()
JS="""(props)=>{
 const fix=f=>f.replace(/__Fraunces[^,]*/g,'Fraunces').replace(/__GeistMono[^,]*|__Geist_Mono[^,]*/g,'Geist Mono').replace(/__Geist[^,]*/g,'Geist');
 for(const el of document.querySelectorAll('body *')){
   const cs=getComputedStyle(el); let s='';
   for(const p of props){let v=cs.getPropertyValue(p); if(p==='font-family') v=fix(v); if(v) s+=p+':'+v+';';}
   el.setAttribute('style',s); el.removeAttribute('class');
 }
 document.querySelectorAll('script,link,noscript,next-route-announcer,[hidden]').forEach(e=>e.remove());
 const b=getComputedStyle(document.body);
 return '<!doctype html><html lang="it"><head><meta charset="utf-8"></head><body style="margin:0;background:'+b.backgroundColor+';font-family:Geist;width:'+window.innerWidth+'px">'+document.body.innerHTML+'</body></html>';
}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    ctx=await b.new_context(viewport={"width":1440,"height":900})
    pg=await ctx.new_page()
    await pg.goto(base+"/accedi?next=/app"); await pg.wait_for_load_state("networkidle")
    await pg.fill('input[type=email]',"test@azienda.it"); await pg.click('button:has-text("Mandami il codice")')
    await pg.fill('input[autocomplete=one-time-code]',"000000"); await pg.click('button:has-text("Entra")')
    await pg.wait_for_timeout(2500)
    for path,name in pages:
      for w,h,suf in [(1440,900,"d"),(390,844,"m")]:
        await pg.set_viewport_size({"width":w,"height":h})
        await pg.goto(base+path); await pg.wait_for_load_state("networkidle"); await pg.wait_for_timeout(400)
        html=await pg.evaluate(JS, PROPS)
        fn=f"/tmp/figma-{tag}-{name}-{suf}.html"; open(fn,"w").write(html); print(fn, len(html))
    await b.close()
asyncio.run(main())
