from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=__import__("os").environ.get("CHROME"),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':830},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("window.readings=[];window.Android={stop(){},buzz(){},speak(t,v,id){readings.push(t);setTimeout(()=>speechDone(id),120)}}")
 p.goto(Path('assets/index.html').absolute().as_uri())
 ev=p.evaluate
 def snap(n):p.screenshot(path='../'+n+'.png')
 snap('home')
 for i in range(3):
  ev(f"setup({i});$('seed').value='FUSION';begin(0)")
  p.wait_for_timeout(220)
  assert ev('view')=='play',errors
  snap('play'+str(i))
  r=p.locator('#board').bounding_box()
  origin=ev('JSON.stringify(g.tray[0])')
  for j in range(4):
   p.touchscreen.tap(r['x']+r['width']/6,r['y']+1.14*r['width'])
   if j==0:assert ev('JSON.stringify(g.tray[0])')!=origin
  assert ev('JSON.stringify(g.tray[0])')==origin
  assert ev('g.moves')==0
  p.locator('.token').first.hover()
  assert ev('!!peek')
  p.mouse.move(0,0)
  p.locator('.token').first.tap()
  assert ev('peek.pin')
  frozen=ev('g.clock');p.wait_for_timeout(200);assert frozen==ev('g.clock')
  snap('tooltip')
  p.locator('#inspect button').last.tap()
  assert ev('peek===null')
  for n in range(30):
   if ev('view')!='play':break
   k,x,y,w,h=ev('()=>{let [k,x,y]=best(g);return [k,x,y,width(g.tray[k]),height(g.tray[k])]}')
   r=p.locator('#board').bounding_box();s=r['width']/1000
   p.mouse.move(r['x']+(166+k*333)*s,r['y']+1150*s);p.mouse.down()
   p.mouse.move(r['x']+(20+(x+w/2)*96)*s,r['y']+(115+(y+h/2)*96)*s,steps=3)
   assert ev('!!drag?.m'),(errors,n,k,x,y)
   p.mouse.up()
  p.wait_for_timeout(1000)
  assert ev('view')=='reward',(errors,ev('view'),ev('g.score'))
  snap('reward'+str(i))
  c=ev('g.clock')
  p.locator('.card > button').first.click()
  assert ev('view')=='reward'
  assert ev('readings[readings.length-1]===reading(cards[g.options[0]])')
  assert ev('g.clock')==c
  p.locator('article button').first.click()
  assert ev('g.level')==2
  assert ev("document.querySelectorAll('.token').length===new Set(run.build).size")
  ev('pause()');p.reload();ev('resumeRun()')
  assert ev('g.level')==2
  ev('home()')
 assert ev("cards.every(c=>reading(c).toLowerCase().split(c.name.toLowerCase()).length==2)")
 assert ev("()=>{readings=[];cards.forEach(c=>speakCard(c.id));return readings.length==275&&cards.every((c,i)=>readings[i]===c.name+'. '+c.desc)}")
 ev("setup(1);begin(1);g.left=0;check()");assert ev("view=='fail'")
 ev("retry();g.left=0;check();retry();g.left=0;check()");assert ev("run.retries==0&&view=='fail'")
 ev("setup(0);begin(1);lose();retry()");assert ev("run.build.length==1&&view=='play'")
 ev("setup(2);begin(1);pause()");clock=ev("g.clock");p.wait_for_timeout(250);assert ev("g.clock")==clock
 ev("play();say('Listen.')");clock=ev("g.clock");p.wait_for_timeout(50);assert ev("g.clock")==clock
 ev("g.clock=.01");p.wait_for_timeout(300);assert ev("view=='fail'")
 for w,h in [(320,568),(412,915),(800,1100)]:
  p.set_viewport_size({'width':w,'height':h})
  ev("setup(0);begin(0)")
  assert ev("$('board').getBoundingClientRect().bottom<innerHeight")
  assert ev("$('tools').getBoundingClientRect().bottom<=innerHeight")
 print("All modes, drag previews, level clears, reward speech, save restore, retries, pause, timeout, layouts and 275 readings passed")
 print(errors)
 assert not errors
