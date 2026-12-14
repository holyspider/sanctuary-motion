"""End-to-end offline pack test: local palette, PNG/MP4 ZIP, project round trip and LED-aspect export."""
import json, os, pathlib, subprocess, sys, zipfile
from io import BytesIO
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright, expect

url=sys.argv[1]
out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
art=Image.new('RGB',(300,180),'#1b1837');d=ImageDraw.Draw(art)
d.rectangle((40,20,210,170),fill='#b9479b')
d.ellipse((175,15,285,150),fill='#2cabca')
p=out/'test-art.png';art.save(p)

with sync_playwright() as pl:
    browser=pl.chromium.launch(executable_path=os.environ['CHROMIUM'],headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,wait_until='load')
    page.wait_for_function("typeof settings !== 'undefined' && !!settings",timeout=10000)
    def set_(key,v):
        page.evaluate("""([key,v])=>{const x=document.getElementById(key);if(x.type==='checkbox')x.checked=v;else x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));}""",[key,v])
    def snap():return page.evaluate("""()=>{const s=snapshot();return {id:s.id,bg:s.bg,accent:s.accent,title:s.title,lower:s.lowerThirdName,place:s.placements,fx:s.fx,finishes:s.finishes,clockFont:s.countdownFont};}""")
    def save(btn,path,timeout=15000):
        with page.expect_download(timeout=timeout) as f: page.locator(btn).click()
        f.value.save_as(path)
    page.evaluate("choose(assets.findIndex(l=>l.id==='catalog-glass-cross'))")
    page.locator('#jumpService').click()
    page.locator('#serviceName').fill('A Place of Peace')
    color=snap()['accent']
    page.locator('#serviceArt').set_input_files(p)
    expect(page.locator('#serviceStatus')).to_contain_text('Colors matched',timeout=9000)
    assert snap()['accent']!=color
    set_('titleOn',True);set_('titleText','A Place of Peace');set_('titleSub','Sanctuary of the Palm Beaches')
    set_('lowerThirdOn',True);set_('lowerThirdName','Edward Cruz');set_('lowerThirdTitle','Welcome')
    set_('countdownFont','editorial')
    page.locator('#dragLowerThird').focus();page.keyboard.press('Shift+ArrowUp')
    set_('finishSelect','catalog-glass-ripple');page.evaluate("$('addFinish').click()")
    expected=snap();assert expected['place']['lowerThird']['y']==-5
    set_('size','custom');set_('width',3072);set_('height',768);set_('fps',24);set_('seconds',3)
    assert '3072 × 768' in page.locator('#serviceLoopSpec').text_content()
    service=out/'A Place of Peace.sanctuary.json';save('#serviceSave',service)
    page.locator('#jumpExport').click()
    save('#still',out/'led-wall-3072x768.png')
    assert Image.open(out/'led-wall-3072x768.png').size==(3072,768)
    set_('lowerThirdName','Not original');set_('bg','#fa0011');set_('titleText','Changed')
    page.locator('#jumpService').click()
    page.locator('#serviceOpenFile').set_input_files(service)
    expect(page.locator('#serviceStatus')).to_contain_text('Opened A Place of Peace',timeout=9000)
    assert snap()==expected,(snap(),expected)
    assert page.locator('#serviceName').input_value()=='A Place of Peace'
    page.locator('#serviceRestore').click();assert snap()['title']=='Changed'
    page.locator('#serviceOpenFile').set_input_files(service)
    expect(page.locator('#serviceStatus')).to_contain_text('Opened A Place of Peace',timeout=9000)
    assert snap()==expected
    page.reload(wait_until='load');page.wait_for_function("typeof settings !== 'undefined' && !!settings")
    assert snap()==expected
    page.locator('#jumpService').click()
    page.locator('#settings-service').evaluate("e=>e.scrollTop=0")
    page.screenshot(path=out/'Sanctuary Motion - Service Pack.png',animations='disabled')
    # The full five-minute animated encode is measured at a small test frame.
    set_('width',416);set_('height',320);set_('quality','standard')
    assert page.locator('#serviceProgress').is_hidden()
    pack=out/'A Place of Peace - Service Pack.zip'
    save('#servicePack',pack,120000)
    expected_names={'01-countdown-play-once.mp4','02-worship-loop.mp4','03-welcome.png','04-sermon.png',
                    '05-lower-third-transparent.png','sanctuary-service-a-place-of-peace.sanctuary.json','start-here.txt'}
    with zipfile.ZipFile(pack) as z:
        assert z.testzip() is None
        assert set(z.namelist())==expected_names,z.namelist()
        assert Image.open(BytesIO(z.read('03-welcome.png'))).size==(416,320)
        alpha=Image.open(BytesIO(z.read('05-lower-third-transparent.png'))).getchannel('A')
        assert alpha.getbbox()[3]<320 and alpha.getpixel((0,0))==0
        for f in ['01-countdown-play-once.mp4','02-worship-loop.mp4']: z.extract(f,out)
    for f,duration,frames in [('01-countdown-play-once.mp4',300,7200),('02-worship-loop.mp4',3,72)]:
        meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_name,nb_frames,width,height','-of','json',str(out/f)]))
        assert float(meta['format']['duration'])==duration
        assert meta['streams'][0]['codec_name']=='h264'
        assert int(meta['streams'][0]['nb_frames'])==frames
        assert (meta['streams'][0]['width'],meta['streams'][0]['height'])==(416,320)
    assert not errors,errors
    print('Saved/reopened/restored a project, selected image colors, exported exact-size LED still, verified CRC and all seven ZIP files. H.264 count: 7,200 countdown frames and 72 loop frames.')
