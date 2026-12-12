"""Browser checks for skinned character proportions, walking and touch entry."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto((root/'index.html').as_uri(),wait_until='networkidle')
    page.wait_for_function('nycPeople.ready || nycPeople.error')
    assert page.evaluate('nycPeople.ready && nycPeople.count === 8 && !nycPeople.error')
    page.locator('#enter').click()
    page.locator('#people-tour').click()
    page.wait_for_timeout(200)
    # Measure deformed vertices: r128's unskinned Box3 gives misleading dimensions.
    dimensions=page.evaluate('''()=>nycPeople.people.slice(0,2).map(p=>{
      p.root.updateMatrixWorld(true);const box=new THREE.Box3();
      p.root.traverse(o=>{if(!o.isSkinnedMesh)return;const v=new THREE.Vector3();
      for(let i=0;i<o.geometry.attributes.position.count;i++){
        v.fromBufferAttribute(o.geometry.attributes.position,i);o.boneTransform(i,v);
        v.applyMatrix4(o.matrixWorld);box.expandByPoint(v);
      }});const head=p.root.getObjectByName('mixamorigHead').getWorldPosition(new THREE.Vector3());
      const hand=p.root.getObjectByName('mixamorigLeftHand').getWorldPosition(new THREE.Vector3());
      return {height:box.max.y-box.min.y,feet:box.min.y,handBelowHead:hand.y<head.y};
    })''')
    assert all(1.4<d['height']<2.0 and -.2<d['feet']<.6 and d['handBelowHead'] for d in dimensions),dimensions
    before=page.evaluate('nycPeople.people[2].root.position.toArray()')
    page.wait_for_function('(x)=>Math.abs(nycPeople.people[2].root.position.x-x)>.12',arg=before[0],timeout=15000)
    after=page.evaluate('nycPeople.people[2].root.position.toArray()')
    assert abs(after[0]-before[0])>.1,(before,after)
    assert page.evaluate('nycPeople.people.every(p=>nycDebug.canWalk(p.root.position.x,p.root.position.z))')
    page.get_by_role('button',name='操作指南',exact=True).click()
    before=page.evaluate('nycPeople.people[2].root.position.toArray()')
    page.wait_for_timeout(250)
    assert before==page.evaluate('nycPeople.people[2].root.position.toArray()')
    page.keyboard.press('Escape')
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_timeout(100)
    before=page.evaluate('nycPeople.people[2].root.position.toArray()')
    page.wait_for_timeout(250)
    assert before==page.evaluate('nycPeople.people[2].root.position.toArray()')
    page.emulate_media(reduced_motion='no-preference')
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#people-tour-mobile').wait_for(state='visible')
    page.locator('#people-tour-mobile').click()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.screenshot(path=str(root.parent/'nyc-people-mobile.png'))
    page.set_viewport_size({'width':1440,'height':960})
    page.locator('#people-tour').click()
    page.screenshot(path=str(root.parent/'nyc-people-desktop.png'))
    assert not errors,errors
    print(json.dumps({'passed':True,'count':8,'dimensions':dimensions,'checks':['skinned_height','feet_at_ground','natural_arm_pose','walking','building_clearance','help_pauses','reduced_motion','mobile_entry'],'errors':errors}))
    browser.close()
