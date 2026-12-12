"""Follow visible controls from a fresh load; never reposition the camera in code."""
from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for mobile in (False,True):
        page=browser.new_page(viewport={'width':390 if mobile else 1280,'height':844 if mobile else 900},is_mobile=mobile,has_touch=mobile)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(os.environ.get('CAFE_URL',Path('cafe.html').resolve().as_uri()),wait_until='networkidle')
        page.locator('#explore').click()
        page.locator('#order-coffee').wait_for(state='visible',timeout=20000)
        page.locator('#order-coffee').click()
        page.locator('#action-dialog').wait_for(state='visible',timeout=15000)
        page.locator('[data-drink="latte"]').click()
        page.locator('#brew-drink').click()
        page.wait_for_function('!cafeDebug.actions.getState().brewing')
        page.locator('#find-cup').click()
        page.locator('#sip-coffee').wait_for(state='visible',timeout=15000)
        page.locator('#sip-coffee').click()
        page.wait_for_function('cafeDebug.actions.getState().sips===2')
        page.wait_for_timeout(1200)
        page.locator('#return-cup').click()
        page.locator('#find-seat').click()
        page.locator('#stand-up').wait_for(state='visible',timeout=15000)
        page.wait_for_timeout(650)
        page.screenshot(path='../cafe-fixed-'+('mobile' if mobile else 'desktop')+'.png')
        page.locator('#stand-up').click()
        assert not page.evaluate('cafeDebug.walk.getState().seated')
        assert not errors,errors
        print(json.dumps({'mobile':mobile,'passed':True,'flow':'enter → order → brew → take cup → sip → return → sit → stand'}))
        page.close()
    browser.close()
