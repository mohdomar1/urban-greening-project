"""Optional developer test; requires Python Playwright and Chromium."""
from pathlib import Path
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    import os, shutil
    executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
    browser=p.chromium.launch(executable_path=executable,args=['--no-sandbox'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('https://**/*',lambda r:r.abort()) # simulate external network outage
    page.on('dialog',lambda d:d.accept())
    page.goto(f'http://127.0.0.1:{server.server_port}')
    def nav(name):page.locator(f'nav [data-page={name}]').click()
    def fill(form,**values):
        for key,value in values.items():
            el=page.locator(f'#{form} [name={key}]')
            if el.evaluate('(e)=>e.tagName')=='SELECT':el.select_option(value)
            else:el.fill(value)
    def submit(form):page.locator(f'#{form} button[type=submit], #{form} button:not([type])').first.click()
    def stats():return page.locator('#stats strong').all_text_contents()
    assert stats()==['10','4','7','2','3','5'];print('PASS seed and dashboard')
    nav('trees');fill('tree-form',species='Test Neem',location='Test site',lat='17.91',lng='77.51',remarks='Test');submit('tree-form')
    assert stats()[0]=='11';page.locator('#tree-search').fill('Test Neem');assert page.locator('#tree-list tbody tr').count()==1
    page.locator('#tree-filter').select_option('Dead');assert 'No matching' in page.locator('#tree-list').inner_text();page.locator('#tree-filter').select_option('')
    page.locator('[data-action=edit][data-id=T-011]').click();fill('tree-form',health='Needs Maintenance');submit('tree-form');assert stats()[3]=='3';print('PASS tree create, search, filter, edit')
    fill('tree-form',species='   ',location='Test');submit('tree-form');assert 'required' in page.locator('#message').inner_text();assert stats()[0]=='11';print('PASS validation')
    nav('adopt');page.locator('[data-action=adopt][data-id=T-011]').click();fill('adopt-form',volunteer='Test volunteer');submit('adopt-form');assert stats()[4]=='4';assert page.locator('[data-action=adopt][data-id=T-011]').count()==0
    assert page.evaluate("() => {try {Store.adopt('T-011',{volunteer:'Duplicate',date:Store.today()});return false;}catch(e){return true;}}")
    page.locator('[data-action=cancel-adoption][data-id=T-011]').click();assert stats()[4]=='3';page.locator('[data-action=adopt][data-id=T-011]').click();fill('adopt-form',volunteer='Test volunteer');submit('adopt-form');print('PASS adopt, duplicate prevention, cancel')
    nav('map');page.wait_for_function("document.querySelector('#map-status').textContent.includes('unavailable')");fill('space-form',name='Test park',location='Test',lat='17.9',lng='77.5');submit('space-form');assert stats()[1]=='5';assert 'Test park' in page.locator('#location-list').inner_text();print('PASS offline map list and add location')
    nav('issues');fill('issue-form',location='Test site',description='Test report');submit('issue-form');assert stats()[5]=='6';page.locator('[data-report=R-006]').select_option('Resolved');assert page.locator('[data-report=R-006]').input_value()=='Resolved';print('PASS issue create and update')
    page.reload();assert stats()==['11','5','7','3','4','6'];nav('issues');assert page.locator('[data-report=R-006]').input_value()=='Resolved';print('PASS reload persistence')
    nav('trees');page.locator('[data-action=delete][data-id=T-011]').click();assert stats()[0]=='10' and stats()[4]=='3';nav('map');assert 'Test Neem' not in page.locator('#location-list').inner_text();print('PASS cascading tree deletion')
    nav('about');page.locator('#reset').click();assert stats()==['10','4','7','2','3','5'];print('PASS reset')
    page.set_viewport_size({'width':390,'height':844});nav('dashboard');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');print('PASS mobile dashboard layout')
    assert not errors,errors;print('PASS no uncaught JavaScript errors (external network blocked)')
    browser.close()
server.shutdown()
