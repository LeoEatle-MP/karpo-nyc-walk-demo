"""Check focused cafe views, touch controls, lighting and reference photo."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.goto((root/'cafe.html').as_uri(),wait_until='networkidle')
    page.wait_for_function('window.cafeDebug && cafeDebug.getState().human!=="loading"')
    assert page.locator('#world').get_attribute('data-ready')=='webgl'
    assert page.evaluate('cafeDebug.getState().human')=='ready'
    page.locator('#explore').click()
    assert page.evaluate('cafeDebug.walk.getState().active')
    page.locator('#front').click()
    page.wait_for_function('Math.abs(cafeDebug.getState().distance-10.8)<.02')
    page.screenshot(path=str(root.parent/'cafe-detail-front.png'))
    page.locator('#table').click()
    page.wait_for_function('cafeDebug.getState().view==="table" && cafeDebug.getState().distance<3.5')
    assert page.locator('#table').get_attribute('aria-pressed')=='true'
    page.screenshot(path=str(root.parent/'cafe-detail-table.png'))
    page.locator('#inside').click()
    page.wait_for_function('cafeDebug.getState().view==="inside" && cafeDebug.getState().target[2]<-7')
    assert page.locator('#inside-zones').is_visible()
    page.screenshot(path=str(root.parent/'cafe-detail-interior-bar.png'))
    page.locator('#inside-seat').click()
    page.wait_for_function('cafeDebug.getState().target[0]>2')
    page.screenshot(path=str(root.parent/'cafe-detail-interior-seat.png'))
    page.locator('#front').click()
    assert not page.locator('#inside-zones').is_visible()
    page.locator('#light').click()
    assert page.evaluate('cafeDebug.getState().night')
    page.screenshot(path=str(root.parent/'cafe-detail-evening.png'))
    page.locator('#reference').click()
    assert page.locator('#reference-dialog').is_visible()
    assert page.locator('#reference-dialog img').evaluate('e=>e.complete&&e.naturalWidth===1200')
    assert page.locator('#close-photo').evaluate('e=>e===document.activeElement')
    page.keyboard.press('Escape')
    assert not page.locator('#reference-dialog').is_visible()
    assert page.locator('#reference').evaluate('e=>e===document.activeElement')
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#front').click()
    page.wait_for_function('Math.abs(cafeDebug.getState().distance-16.8)<.02')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    for control in ['front','table','inside','light','reference']:
        assert page.locator('#'+control).bounding_box()['height']>=44
    page.locator('#light').click()
    page.screenshot(path=str(root.parent/'cafe-detail-mobile.png'))
    before=page.evaluate('cafeDebug.camera.position.toArray()')
    page.mouse.move(190,380)
    page.mouse.down()
    page.mouse.move(235,400,steps=4)
    page.mouse.up()
    page.wait_for_function('(before)=>cafeDebug.camera.position.distanceTo(new THREE.Vector3(...before))>.3',arg=before)
    page.mouse.wheel(0,-200)
    page.wait_for_function('cafeDebug.getState().distance<16')
    page.locator('#inside').click()
    page.wait_for_function('cafeDebug.getState().view==="inside" && cafeDebug.getState().distance<=3')
    page.screenshot(path=str(root.parent/'cafe-detail-interior-mobile.png'))
    page.mouse.move(180,390);page.mouse.down();page.mouse.move(360,700,steps=5);page.mouse.up()
    page.mouse.wheel(0,1000)
    page.wait_for_function('cafeDebug.getState().distance<=3.01')
    assert page.evaluate('(()=>{const p=cafeDebug.camera.position;return p.x>-3.85&&p.x<3.85&&p.z>-8.1&&p.z<-3&&p.y>1.2&&p.y<3.6})()')
    assert not errors,errors
    print(json.dumps({'passed':True,'checks':['front_view','table_view','interior_bar','interior_seating','interior_camera_bounds','night_lighting','photo_reference','focus_restore','mobile_layout','touch_target_size','drag_orbit','zoom'],'errors':errors}))
    browser.close()
