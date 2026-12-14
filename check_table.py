"""Follow visible controls, including a real tap on the parked latte, on two viewports."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

URL = os.environ.get('CAFE_URL', Path('cafe.html').resolve().as_uri())
with sync_playwright() as p:
    browser = p.chromium.launch(args=['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for mobile in (True, False):
        width, height = (390, 844) if mobile else (1100, 720)
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=mobile,
                                is_mobile=mobile, reduced_motion='no-preference' if mobile else 'reduce')
        page.set_default_timeout(25000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(URL, wait_until='domcontentloaded')
        def press(selector):
            control = page.locator(selector)
            control.tap() if mobile else control.click()

        def settled():
            page.wait_for_function('!cafeDebug.walk.getState().approaching && !cafeDebug.actions.getState().transferring')

        def cup():
            return page.evaluate('''()=>{const o=cafeDebug.actions.roots.find(o=>o.userData.role==='pickup');
              const p=o.getWorldPosition(new THREE.Vector3());p.y+=.06;p.project(cafeDebug.camera);
              return {uuid:o.uuid,drink:o.userData.drink,sips:o.userData.sips,held:o.parent===cafeDebug.camera,
              x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,z:o.position.z};}''')

        press('#explore')
        press('#order-coffee')
        press('[data-drink="latte"]')
        press('#brew-drink')
        press('#find-cup')
        settled()
        latte = cup()
        assert latte['drink'] == 'latte' and latte['held']
        press('#find-seat')
        page.locator('#stand-up').wait_for(state='visible')
        page.wait_for_timeout(1350)
        press('#return-cup')
        settled()
        parked = cup()
        assert parked['uuid'] == latte['uuid'] and not parked['held'] and abs(parked['z'] + 6.87) < .01
        page.screenshot(path=f'../latte-{width}.png')
        assert page.evaluate('([x,y])=>document.elementFromPoint(x,y).tagName', [parked['x'],parked['y']]) == 'CANVAS'
        pointer = page.touchscreen.tap if mobile else page.mouse.click
        pointer(parked['x'], parked['y'])
        page.locator('#sip-coffee').wait_for(state='visible', timeout=5000)
        press('#sip-coffee')
        press('#return-cup')
        settled()
        assert cup()['sips'] == 2
        press('#quiet')
        assert page.locator('#cafe-actions').is_hidden() and page.locator('#quiet').is_visible()
        press('#quiet')
        press('#stand-up')
        press('#resume-cup')
        page.locator('#sip-coffee').wait_for(state='visible')
        settled()
        again = cup()
        assert again['uuid'] == latte['uuid'] and again['held'] and again['sips'] == 2
        assert '拿铁' in page.locator('#cup-status').inner_text()
        assert page.evaluate('cafeDebug.walk.getState().seated')
        press('#return-cup')
        settled()
        press('#return-cup')
        assert not page.evaluate('cafeDebug.actions.getState().onTable')
        assert not errors, errors
        print('Passed', width, 'latte, tabletop tap, sip, hide, stand, resume, return')
        page.close()
    browser.close()
