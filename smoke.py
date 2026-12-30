"""Isolated Chromium integration test. Run with python3 smoke.py [--all]."""
import os
import sys
from threading import Thread

from playwright.sync_api import sync_playwright
from start import Gateway,Server,Quiet,make_server


codes={}
with make_server("127.0.0.1",0,None,server_class=Server,handler_class=Quiet) as server, sync_playwright() as pw:
    base=f"http://127.0.0.1:{server.server_port}"
    server.set_app(Gateway(base,True,codes.__setitem__))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.goto(url)
    page.wait_for_selector("#carry")
    sizes = [320, 375, 390, 768, 820, 980, 1024, 1280, 1440]

    def check_widths():
        for width in sizes:
            page.set_viewport_size({"width": width, "height": 844})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width

    check_widths()
    page.click('header .launch')
    page.fill('#email','qa@example.test')
    page.click('#send button')
    page.wait_for_selector('#code')
    page.fill('#code',codes['qa@example.test'])
    page.click('#verify .primary')
    page.click('dialog [data-starter="7"]')
    page.wait_for_selector("#pack")
    assert page.input_value("#pack") == "7"
    page.fill("#name", "FrameKit QA")
    page.click('[data-act="makeproject"]')
    page.wait_for_function("p.name === 'FrameKit QA' && d.shots.length === 4")
    check_widths()
    page.evaluate("""async () => {
       const file = await (await fetch('../landing/covers/p0.webp')).blob()
       await loadFiles([new File([file], 'sample.webp', {type:'image/webp'})],'img',true)
       if(!s.img) throw Error('Image import failed')
       checkpoint()
       edit(s,'title','Test naslov')
       s.bg = s.img
       changeDevice(1)
       finish()
       await act('duplicate')
       if (d.shots.length !== 5) throw Error('Duplicate')
       await act('delete')
       if (d.shots.length !== 4) throw Error('Delete')
       await act('undo')
       if (d.shots.length !== 5) throw Error('Undo')
       await act('undo')
       save()
    }""")
    page.wait_for_function("notice === 'Saved locally' && !busy")
    page.reload()
    page.wait_for_function("typeof p!=='undefined' && p?.name === 'FrameKit QA'")
    assert page.evaluate("d.dev===1 && d.shots.length===4 && s.title==='Test naslov' && !!s.img && s.bg===s.img")
    page.click('header [data-act=export]')
    page.select_option("#scope", label="Selected screen")
    assert "1 PNG" in page.inner_text(".summaryFacts")
    page.keyboard.press("Escape")
    assert not errors, errors
    print("OK · gallery, responsive layout, project creation, edits, undo, IndexedDB, export selection")
    page.goto(url + "landing/index.html#studio")
    page.click('#platform button:nth-child(2)')
    page.fill('#title','Plan a weekend')
    page.fill('#subdemo','FrameKit test')
    page.click('#carry')
    page.click('#confirmCarry')
    page.wait_for_function("typeof p!=='undefined' && p?.name === 'Howmch'")
    assert page.evaluate("p.os===1 && l.sets.every(t=>t.shots.length===5 && t.shots[0].title==='Plan a weekend' && t.shots[0].subtitle==='FrameKit test')")
    page.click('[data-act="os:0"]')
    page.wait_for_function('p.os===0')
    page.click("#canvasTone")
    page.wait_for_function("notice === 'Saved locally' && !busy")
    tone = page.get_attribute("body", "data-tone")
    assert tone == "paper"
    page.reload()
    page.wait_for_selector("#canvasTone")
    assert page.get_attribute("body", "data-tone") == tone
    page.set_viewport_size({"width":390,"height":844})
    page.click('.screenPager button:nth-child(3)')
    assert page.evaluate("index === 2")
    page.click('header [data-act=projects]')
    page.fill('#projectQuery','FrameKit QA')
    assert page.locator('#projectGrid button:visible').count()==1
    page.click('#projectGrid button:visible')
    page.wait_for_function("p.name==='FrameKit QA'")
    assert not errors, errors
    print("OK · live edit, both stores, paper canvas, navigation, project search")
    page.goto(url+'landing/index.html#editions')
    page.click('#editionsLab [data-ed="2"]')
    page.click('#editionsLab [data-tier="0"]')
    page.click('#editionsLab .edOpen')
    page.wait_for_function("typeof p!=='undefined' && p?.name==='Stereo · Free'")
    page.evaluate("edit(s,'title','My own song')")
    page.click('header [data-act=export]')
    assert page.input_value('#scope')=='Selected screen'
    page.select_option('#scope',label='Current listing')
    page.click('[data-act=download]')
    page.click('#stay')
    assert page.input_value('#scope')=='Selected screen'
    page.keyboard.press('Escape')
    page.click('#planEntry')
    page.click('[data-ed="1"]')
    page.click('.edApply')
    assert page.evaluate("p.proEdition && s.title==='My own song' && s.img.includes('art20') && state.projects.at(-2).proEdition===false")
    page.click('header [data-act=export]')
    page.click('[data-act=download]')
    page.click('#trial')
    assert page.evaluate("!Plans.blocked(5)")
    page.keyboard.press('Escape')
    page.click('#planEntry')
    page.click('#comparePlans')
    assert page.evaluate("Plans.blocked(1)")
    assert not errors,errors
    print('OK · collections, free PNG, ZIP offer, original preserved, start and end demo')
    if "--all" in sys.argv:
        page.goto(url + "qa.html")
        page.evaluate("runTests(false)")
        print(page.inner_text("#status"))
        assert page.locator("#results b").count() == 0, page.locator("#results b").all_text_contents()
        assert page.evaluate("bar.value === bar.max")
    browser.close()
    server.shutdown()
