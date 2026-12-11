"""Meaningful browser checks for planning a date while exploring the scene."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=[
        '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
    ])
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root / 'index.html').as_uri(), wait_until='networkidle')
    assert page.locator('#world').get_attribute('data-ready') == 'webgl'
    assert page.evaluate('nycDebug.canWalk(25.439,-26.548)')
    assert not page.evaluate('nycDebug.canWalk(25.439+5.4*Math.cos(.25),-26.548-5.4*Math.sin(.25))')
    page.locator('#toggle-panel').click()
    assert not page.locator('#panel').is_visible()
    page.locator('#toggle-panel').click()
    assert page.locator('#panel').is_visible()

    # Typing movement letters into the search field must not trigger movement.
    field = page.locator('#place-search')
    field.click()
    field.press_sequentially('waverly')
    assert field.input_value() == 'waverly'
    assert page.locator('#places-list .place:visible').count() == 1
    field.fill('not-a-real-place')
    assert page.locator('.no-results').is_visible()
    field.fill('')

    for i in range(3):
        page.locator('#places-list .place').nth(i).click()
        page.locator('#add-place').click()
        page.locator('#close-detail').click()
    page.locator('#tab-route').click()
    page.get_by_role('button', name='上移 BLUE NOTE', exact=True).click()
    names = page.locator('#route-list .route-item > span').all_text_contents()
    assert names[0].endswith('BLUE NOTE'), names
    assert 'origin=40.730763819064' in page.locator('#route-nav').get_attribute('href')
    page.reload(wait_until='networkidle')
    assert page.locator('#route-count').inner_text() == '3 / 3 站'
    page.locator('#tab-route').click()
    assert page.locator('#route-list .route-item > span').first.inner_text().endswith('BLUE NOTE')
    with page.expect_download() as download:
        page.locator('#download-route').click()
    assert 'BLUE NOTE' in Path(download.value.path()).read_text()

    page.locator('#tab-places').click()
    page.locator('#places-list .place').first.click()
    page.locator('#guide-place').click()
    page.locator('.guide-hud').wait_for(state='visible')
    assert 'CAFFE REGGIO' in page.locator('.guide-hud').inner_text()
    page.locator('.guide-hud').click()
    assert page.evaluate('Number.isFinite(nycDebug.getPosition().yaw)')
    page.locator('#day').click()
    assert page.locator('body').evaluate("e=>e.classList.contains('evening')")
    page.get_by_role('button', name='操作指南', exact=True).click()
    assert page.locator('#help').is_visible()
    before = page.evaluate('nycDebug.getPosition()')
    page.keyboard.down('KeyW')
    page.wait_for_timeout(250)
    page.keyboard.up('KeyW')
    assert before == page.evaluate('nycDebug.getPosition()')
    page.keyboard.press('Escape')
    assert not page.locator('#help').is_visible()
    page.locator('#home').click()
    page.locator('#toggle-panel').click()
    page.screenshot(path=str(root.parent / 'nyc-detail-evening.png'))

    # Touch-sized controls, local route retention, search and drawer interactions.
    page.set_viewport_size({'width': 390, 'height': 844})
    page.reload(wait_until='networkidle')
    assert page.locator('#route-count').inner_text() == '3 / 3 站'
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#enter').click()
    page.locator('.mini-home').wait_for(state='visible')
    before = page.evaluate('nycDebug.getPosition()')
    box = page.get_by_role('button', name='向前', exact=True).bounding_box()
    page.mouse.move(box['x'] + box['width']/2, box['y'] + box['height']/2)
    page.mouse.down()
    page.wait_for_timeout(1000)
    page.mouse.up()
    after = page.evaluate('nycDebug.getPosition()')
    assert abs(after['z']-before['z']) > .5
    page.locator('#toggle-panel').click()
    page.locator('#tab-route').click()
    page.locator('#clear-route').click()
    assert page.locator('#route-count').inner_text() == '0 / 3 站'
    page.reload(wait_until='networkidle')
    assert page.locator('#route-count').inner_text() == '0 / 3 站'
    page.screenshot(path=str(root.parent / 'nyc-detail-mobile.png'))
    assert not errors, errors
    print(json.dumps({'passed': True, 'checks': [
        'desktop_drawer', 'search_keyboard', 'empty_search', 'route_reorder',
        'navigation_order', 'route_persistence', 'route_download', 'direction_guide',
        'evening_contrast', 'help_pauses_movement', 'mobile_movement', 'clear_route',
        'mobile_layout',
    ], 'javascript_errors': errors}))
    browser.close()
