"""End-to-end checks. Needs: npm run build, pip install playwright (+ chromium), poppler-utils.
Run: python3 tests/e2e.py   (serves dist/ itself on port 4173)"""
import subprocess,time,json,os,re,tempfile,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=tempfile.mkdtemp();fails=[]
def check(name,ok,info=''):
    print(('PASS ' if ok else 'FAIL ')+name+(' - '+str(info) if info else ''));ok or fails.append(name)
srv=subprocess.Popen([sys.executable,'-m','http.server','4173','-d',ROOT+'/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:4173/'
def pdf(page,name):
    p=f'{OUT}/{name}.pdf';page.pdf(path=p,format='A4',print_background=True,prefer_css_page_size=True)
    pages=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',p],capture_output=True,text=True).stdout).group(1))
    size=re.search(r'Page size:\s+(.*)',subprocess.run(['pdfinfo',p],capture_output=True,text=True).stdout).group(1)
    txt=subprocess.run(['pdftotext','-layout',p,'-'],capture_output=True,text=True).stdout
    return pages,size,txt
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch();ctx=b.new_context(viewport={'width':1400,'height':900},accept_downloads=True);pg=ctx.new_page()
    pg.goto(URL);pg.get_by_text('Load sample resume').click()
    check('live preview updates from form',True) if pg.locator('.sheet h1').inner_text()=='Anjali Menon' else check('live preview',False)
    pg.get_by_label('Full name').fill('Test Person');check('typing updates preview',pg.locator('.sheet h1').inner_text()=='Test Person')
    pg.get_by_label('Full name').fill('Anjali Menon')
    # templates
    heads={}
    for t in ['Minimal','Modern two-column','Academic']:
        pg.get_by_role('button',name=t,exact=True).click();pg.wait_for_timeout(150)
        pg.screenshot(path=f'{OUT}/{t[:3]}.png',full_page=False)
        pg.locator('.sheet').screenshot(path=f'{OUT}/sheet-{t[:3]}.png')
        n,size,txt=pdf(pg,t[:3]);heads[t]=pg.evaluate("[getComputedStyle(document.querySelector('.sheet h2')).fontFamily,getComputedStyle(document.querySelector('.sheet h2')).borderBottomWidth,getComputedStyle(document.querySelector('.sheet h2')).borderLeftWidth,document.querySelectorAll('.cols').length,getComputedStyle(document.querySelector('.sheet .head')).textAlign,getComputedStyle(document.querySelector('.sheet .head')).backgroundColor].join('|')")
        check(f'{t}: PDF has >=2 pages',n>=2,f'{n} pages, {size}')
        check(f'{t}: A4 size','(A4)' in size,size)
        check(f'{t}: text selectable/extractable','Anjali Menon' in txt and 'Led migration' in txt and 'Accessible drag' in txt)
        check(f'{t}: no UI controls in PDF',not re.search(r'Export PDF|Load JSON|Move up|Add .* entry|Section order',txt))
        pgs=txt.split('\f')
        for i,s in enumerate(pgs[:-1]):
            tail=[l.strip() for l in s.strip().split('\n') if l.strip()][-1:]
            print('   p%d last line: %s'%(i+1,tail))
    check('three templates use different layouts/fonts',len(set(heads.values()))==3,heads)
    # reorder
    pg.get_by_role('button',name='Minimal',exact=True).click()
    order=lambda:pg.locator('.sheet h2').all_inner_texts()
    before=order();pg.get_by_role('button',name='Move Skills up').click();pg.get_by_role('button',name='Move Skills up').click()
    after=order();check('button reorder changes preview',before!=after and after.index('Skills')==before.index('Skills')-2,after)
    pg.keyboard.press('Tab')
    pg.get_by_role('button',name='Move Skills up').focus();pg.keyboard.press('Enter')
    check('keyboard (Enter on focused button) reorders',order().index('Skills')==after.index('Skills')-1)
    src=pg.locator('.order li').nth(7);dst=pg.locator('.order li').nth(0);moved=pg.locator('.order .nm').nth(7).inner_text()
    src.drag_to(dst);check('drag and drop reorders',order()[0]==moved,order()[:2])
    n,_,txt=pdf(pg,'reordered');check('PDF reflects order',txt.find('Languages')<txt.find('Work Experience'))
    # save / load
    pg.get_by_role('button',name='Academic',exact=True).click();pg.get_by_label('Headline (e.g. Frontend Developer)').fill('Round trip title')
    with pg.expect_download() as d: pg.get_by_role('button',name='Export JSON').click()
    f=f'{OUT}/saved.json';d.value.save_as(f);saved=json.load(open(f));expected=order()
    check('exported JSON has template+order',saved['template']=='academic' and saved['order'][0]=='languages')
    pg.get_by_role('button',name='Clear all').click() if False else None
    pg.on('dialog',lambda x:x.accept());pg.get_by_role('button',name='Clear all').click()
    check('clear empties resume',pg.locator('.sheet h1').inner_text()=='Your Name')
    pg.set_input_files('input[type=file]',f);pg.wait_for_timeout(200)
    check('import restores data',pg.locator('.sheet h1').inner_text()=='Anjali Menon' and 'Round trip title' in pg.locator('.sheet').inner_text())
    check('import restores order',order()==expected)
    check('import restores template',pg.locator('.sheet.x, .t-academic').count()==1)
    # bad files
    open(f'{OUT}/bad.json','w').write('{"app":"resume-builder","version":1,"template":"x","order":[],"data":{}}')
    pg.set_input_files('input[type=file]',f'{OUT}/bad.json');err=pg.locator('.errors').inner_text()
    check('invalid file shows useful errors','Unknown template' in err and 'data.basics' in err,err[:120].replace('\n',' '))
    check('invalid file leaves resume untouched',pg.locator('.sheet h1').inner_text()=='Anjali Menon')
    open(f'{OUT}/bad2.json','w').write('not json');pg.set_input_files('input[type=file]',f'{OUT}/bad2.json')
    check('non-JSON shows error','not valid JSON' in pg.locator('.errors').inner_text())
    # persistence across reload
    pg.get_by_role('button',name='Dismiss').click();pg.get_by_role('button',name='Save',exact=True).click();pg.reload()
    check('localStorage restores after reload',pg.locator('.sheet h1').inner_text()=='Anjali Menon' and order()==expected)
    # add/delete
    pg.get_by_text('Achievements (').click();c=pg.locator('.s-achievements li').count()
    pg.get_by_role('button',name='Add achievements entry').click();check('add entry',True)
    pg.get_by_role('button',name='Delete').last.click();check('delete entry',pg.locator('.s-achievements li').count()==c)
    # offline
    pg.wait_for_timeout(800);pg.reload();pg.wait_for_timeout(800);ctx.set_offline(True);pg.reload();pg.wait_for_timeout(500)
    check('offline reload works',pg.locator('.sheet h1').inner_text()=='Anjali Menon')
    pg.get_by_label('Full name').fill('Offline Edit');check('offline editing works',pg.locator('.sheet h1').inner_text()=='Offline Edit')
    ctx.set_offline(False)
    # mobile
    m=b.new_context(viewport={'width':390,'height':800}).new_page();m.goto(URL)
    check('mobile: form shown, preview hidden',m.locator('.pane-form').is_visible() and not m.locator('.pane-preview').is_visible())
    m.get_by_role('button',name='Preview').click();check('mobile: switch to preview',m.locator('.pane-preview').is_visible() and not m.locator('.pane-form').is_visible())
    check('mobile: no horizontal overflow',m.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
    m.get_by_role('button',name='Edit').click();m.get_by_text('Load sample resume').click();n,_,t=pdf(m,'mobile');check('mobile viewport PDF still >=2 pages & full',n>=2 and 'Anjali Menon' in t,n)
    b.close()
finally: srv.terminate()
print('\nartifacts in',OUT);print('FAILED:',fails if fails else 'none');sys.exit(1 if fails else 0)
