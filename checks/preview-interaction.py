"""Browser integration smoke. Serve the repository root over HTTP to run."""
import io, json, os, pathlib, subprocess, sys
from PIL import Image
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8842/assets/'
out = pathlib.Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/sanctuary-drag-review')
out.mkdir(exist_ok=True, parents=True)

def pixels(data):
    import base64
    return Image.open(io.BytesIO(base64.b64decode(data.split(',')[1])))

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), headless=True,
                                args=['--no-sandbox','--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width':1440,'height':900}, reduced_motion='reduce')
    err = []
    page.on('pageerror', lambda e: err.append(str(e)))
    page.goto(url, wait_until='load')
    page.locator('#formatTag').wait_for()
    page.wait_for_function("typeof settings !== 'undefined' && !!settings")
    def set_(id,v):
        page.evaluate("""([id,v])=>{
            const el=document.getElementById(id);
            if(el.type==='checkbox')el.checked=v;else el.value=v;
            el.dispatchEvent(new Event('input',{bubbles:true}));
        }""",[id,v])
    def drag(sel,dx,dy, fraction=(.5,.5)):
        b=page.locator(sel).bounding_box()
        assert b and b['width']>10,(sel,b)
        x=b['x']+b['width']*fraction[0]
        y=b['y']+b['height']*fraction[1]
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy,steps=5);page.mouse.up()
    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('sunday-motion-v1'))")
    def canvas():
        return page.evaluate("preview.toDataURL()")
    def choose(id):
        page.evaluate("(id)=>choose(assets.findIndex(l=>l.id===id))",id)
    assert page.locator('#play').get_attribute('data-playing')=='false'
    base=canvas()
    drag('#dragBackdrop',45,-23)
    values=state();assert int(values['shiftX'])>2 and int(values['shiftY'])<-2 and base!=canvas()
    page.locator('#dragBackdrop').focus()
    page.keyboard.press('ArrowRight')
    assert int(state()['shiftX'])==int(values['shiftX'])+1
    page.keyboard.press('Home');assert int(state()['shiftX'])==0 and int(state()['shiftY'])==0
    choose('catalog-glass-cross');assert float(page.locator('#seconds').input_value())==8
    choose('catalog-silhouette-cross');assert float(page.locator('#seconds').input_value())==12
    set_('seconds',22);assert not page.locator('#recommendedLength').is_checked()
    choose('catalog-cross-of-rays');assert float(page.locator('#seconds').input_value())==22
    set_('recommendedLength',True);assert float(page.locator('#seconds').input_value())==7
    set_('titleOn',True);set_('titleText','Welcome');set_('titlePos','top')
    set_('countdownOn',True);set_('countdownStyle','type')
    set_('lowerThirdOn',True);set_('lowerThirdName','Eddie Cruz')
    drag('#dragTitle',45,12);drag('#dragCountdown',60,28);drag('#dragLowerThird',50,-33)
    positions=state()['placements']
    assert all(positions[k]['x']>1 for k in ['title','countdown','lowerThird']),positions
    assert positions['lowerThird']['y']<-2
    first=canvas()
    set_('countdownFont','editorial')
    second=canvas()
    assert first!=second and state()['countdownFont']=='editorial'
    # Positions live in the actual render, not the HTML hover handles.
    net_changes=page.evaluate("""()=>{
       const copies={...settings.placements}, a=preview.toDataURL();
       const b=document.createElement('canvas');b.width=preview.width;b.height=preview.height;
       const c=b.getContext('2d',{alpha:false});
       compose(c,b.width,b.height,0,{...settings,placements:{}},0);
       return a!==b.toDataURL() && Object.keys(copies).length===3;
    }""")
    assert net_changes
    set_('countdownOn',False)
    # A finish can move separately from the backdrop, even at a 150% camera scale.
    set_('finishSelect','catalog-glass-cross')
    page.evaluate("$('addFinish').click()")
    set_('zoom',150)
    assert page.locator('#dragLayer').input_value()=='0'
    drag('#dragBackdrop',55,-15,fraction=(.83,.45))
    values=state()
    assert int(values['shiftX'])==0 and values['finishes'][0]['offset']['x']>2,values['finishes']
    assert values['placements']['lowerThird']==positions['lowerThird']
    page.reload(wait_until='load')
    page.wait_for_function("typeof settings !== 'undefined' && !!settings")
    keep=state()
    assert keep['placements']==positions and keep['countdownFont']=='editorial'
    assert page.evaluate('settings.finishes[0].offset.x')==values['finishes'][0]['offset']['x']
    page.evaluate("$('jumpExport').click()")
    set_('size','custom');set_('width',640);set_('height',360)
    with page.expect_download() as got:
        page.locator('#lowerThirdPNG').click()
    png=out/'lower-third-dragged.png';got.value.save_as(png)
    alpha=Image.open(png).getchannel('A')
    x0,y0,x1,y1=alpha.getbbox()
    assert x0>640*.09 and y1<360*.90 and x1>x0 and y1>y0,(x0,y0,x1,y1)
    with page.expect_download() as got:
        page.locator('#still').click()
    still=out/'dragged-layout.png';got.value.save_as(still)
    assert Image.open(still).size==(640,360)
    set_('countdownOn',True);set_('countdownStyle','type');set_('speed',0);set_('width',320);set_('height',320);set_('fps',24)
    with page.expect_download(timeout=120000) as got:
        page.locator('#video').click()
    assert got.value.suggested_filename.endswith('.mp4'),got.value.suggested_filename
    video=out/'countdown-serif-dragged.mp4';got.value.save_as(video)
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_name,nb_frames',
                                           '-of','json',str(video)]))
    assert float(meta['format']['duration'])==300.0 and meta['streams'][0]['codec_name']=='h264',meta
    assert int(meta['streams'][0]['nb_frames'])==7200,meta
    # A touch pointer should drag the countdown, without scrolling the settings dock.
    m=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    mp=m.new_page();mp.on('pageerror',lambda e:err.append(str(e)))
    mp.goto(url,wait_until='load')
    mp.evaluate("""()=>{
        $('countdownOn').checked=true;$('countdownOn').dispatchEvent(new Event('input',{bubbles:true}));
    }""")
    d=mp.locator('#dragCountdown').bounding_box()
    tx,ty=d['x']+d['width']/2,d['y']+d['height']/2
    cdp=m.new_cdp_session(mp)
    for type_,dx,dy in [('touchStart',0,0),('touchMove',10,9),('touchMove',30,17),('touchEnd',0,0)]:
        cdp.send('Input.dispatchTouchEvent',{'type':type_,'touchPoints':[] if type_=='touchEnd' else [{'x':tx+dx,'y':ty+dy}]})
    assert mp.evaluate("placements.countdown.x")>2
    assert not err,err
    print(json.dumps({'positions':positions,'finish':values['finishes'][0]['offset'],
                      'lowerThirdBounds':alpha.getbbox(),'countdown':meta,'touch':True}))
