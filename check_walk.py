"""Check continuous doorway entry and actual first-person movement."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((root/'cafe.html').as_uri(),wait_until='networkidle')
    page.wait_for_function('window.cafeDebug')
    page.locator('#explore').click()
    assert page.evaluate('cafeDebug.walk.getState().entering')
    start=page.evaluate('cafeDebug.walk.getState().position')
    page.wait_for_function('cafeDebug.walk.getState().doorAngle>.5',timeout=10000)
    page.screenshot(path=str(root.parent/'cafe-pushing-door.png'))
    page.wait_for_function('!cafeDebug.walk.getState().entering',timeout=15000)
    state=page.evaluate('cafeDebug.walk.getState()')
    assert state['active'] and state['position'][2]<-4.5 and state['doorAngle']>.8,state
    assert start[2]>state['position'][2]+3
    assert page.evaluate('cafeDebug.walk.canWalk(1.05,-3)')
    assert not page.evaluate('cafeDebug.walk.canWalk(-2,-3)')
    assert not page.evaluate('cafeDebug.walk.canWalk(-2,-7)')
    assert not page.evaluate('cafeDebug.walk.canWalk(2.3,-7.8)')
    before=page.evaluate('cafeDebug.walk.getState().position')
    page.keyboard.down('KeyW')
    page.wait_for_function('(p)=>new THREE.Vector3(...cafeDebug.walk.getState().position).distanceTo(new THREE.Vector3(...p))>.15',arg=before,timeout=10000)
    page.keyboard.up('KeyW')
    yaw=page.evaluate('cafeDebug.walk.getState().yaw')
    page.mouse.move(570,420);page.mouse.down();page.mouse.move(640,430,steps=3);page.mouse.up()
    assert abs(page.evaluate('cafeDebug.walk.getState().yaw')-yaw)>.1
    page.locator('#reference').click()
    before=page.evaluate('cafeDebug.walk.getState().position')
    page.keyboard.down('KeyW');page.wait_for_timeout(150);page.keyboard.up('KeyW')
    assert before==page.evaluate('cafeDebug.walk.getState().position')
    page.keyboard.press('Escape')
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#walk-pad').wait_for(state='visible')
    for button in page.locator('#walk-pad button').all():
        assert button.bounding_box()['width']>=44
    before=page.evaluate('cafeDebug.walk.getState().position')
    pad=page.get_by_role('button',name='向后走',exact=True).bounding_box()
    page.mouse.move(pad['x']+22,pad['y']+22);page.mouse.down()
    page.wait_for_function('(p)=>new THREE.Vector3(...cafeDebug.walk.getState().position).distanceTo(new THREE.Vector3(...p))>.1',arg=before,timeout=10000)
    page.mouse.up()
    page.screenshot(path=str(root.parent/'cafe-walking-mobile.png'))
    page.locator('#front').click()
    assert not page.evaluate('cafeDebug.walk.active')
    assert page.locator('#walk-pad').is_hidden()
    assert not errors,errors
    print(json.dumps({'passed':True,'checks':['continuous_entry','hinged_door','doorway_clearance','wall_collision','counter_collision','bench_collision','keyboard_movement','first_person_look','dialog_pauses','touch_movement','return_to_front'],'errors':errors}))
    browser.close()
