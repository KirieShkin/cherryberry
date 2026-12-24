from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for w,h in [(1400,850),(390,844),(820,1024)]:
  p=b.new_page(viewport=dict(width=w,height=h))
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
  p.goto(os.getenv('URL','http://localhost:5173/'))
  L=p.locator
  click=lambda x:L(x).click()
  nextstep=lambda:click('footer .primary')
  p.wait_for_function('document.querySelector("canvas")?.width>300')
  get=lambda:L('canvas').evaluate('c=>c.toDataURL().length')
  original=get()
  click('.help');click('dialog .float-right')
  click('header button:last-child');p.keyboard.press("Escape")
  click('header button:first-child');L('dialog .row').first.click()
  for a in L('nav button').all():a.click()
  click('.zoom button:first-child');click('.zoom button:last-child')
  L('nav button').first.click()
  L('input').first.fill('11');assert L('footer .primary').is_disabled()
  for a,n in zip(L('input').all(),[160,94,71,98]):a.fill(str(n))
  p.wait_for_timeout(250);assert original!=get()
  price=L('footer strong').inner_text()
  nextstep()
  for step in range(1,8):
   cards=L('.card').all()
   print(w,step,len(cards),flush=True)
   assert len(cards)==[0,4,7,16,5,8,10,7][step]
   for i,card in enumerate(cards):
    was=card.get_attribute('aria-pressed')
    card.evaluate('e=>e.click()')
    assert card.get_attribute('aria-pressed')==('false' if step==7 and was=='true' else 'true')
    if step==3 and i==9 and w==1400:
     p.wait_for_timeout(400);p.screenshot(path='/tmp/light.png')
   assert L('article').evaluate('a=>a.scrollWidth<=a.clientWidth+1')
   if step==1:
    assert price!=L('footer strong').inner_text()
    p.reload();assert L('.card').last.get_attribute('aria-pressed')=='true'
   nextstep()
  assert L('article .row').count()==14
  for i in range(14):
   L('article .row').nth(i).evaluate('e=>e.click()');L('footer .primary').evaluate('e=>e.click()')
  with p.expect_download() as dl:click('.secondary')
  assert '160 см' in dl.value.path().read_text()
  click('article .primary');assert L('form').count()==1
  click('.back');nextstep()
  for img in ['g0','g1']:
   L('[type=file]').set_input_files('public/'+img+'.webp');L('.upload img').wait_for()
  click('form button[type=button]');assert L('.upload img').count()==0
  L('[type=file]').set_input_files('public/g0.webp');L('.upload img').wait_for()
  click('form .primary');assert not L('form').evaluate('f=>f.checkValidity()')
  for key,val in zip(['name','phone','contact'],['Дина','+79990001122','@cherry']):L('[name='+key+']').fill(val)
  L('[type=checkbox]').check()
  with p.expect_download():click('form .primary')
  nextstep()
  for a in L('.progress button').all():a.evaluate('e=>e.click()')
  p.evaluate('async files=>Promise.all(files.map(src=>{let i=new Image();i.src=src;return i.decode()}))',[f.name for f in Path('public').glob('*.webp')])
  assert not errors,errors
  print(w,'OK',flush=True)
  p.close()
