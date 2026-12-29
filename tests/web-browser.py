import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome",headless=True,args=["--autoplay-policy=no-user-gesture-required"])
    page=b.new_page()
    page.on("console",lambda msg: print("console",msg.text,flush=True))
    page.on("pageerror",lambda error: print("page",error,flush=True))
    page.add_init_script("""const Native=window.AudioWorkletNode;
      window.AudioWorkletNode=class extends Native {
        connect(dest) {
          const probe=this.context.createAnalyser();
          window.probe=probe;
          super.connect(probe);
          return probe.connect(dest);
        }
      };""")
    page.goto(sys.argv[1],wait_until="networkidle")
    page.locator(".pad").first.wait_for(timeout=12000)
    assert page.locator(".pad").count()==8
    page.evaluate("""window.events=[]; document.addEventListener('click', e=>window.events.push(e.target.outerHTML.slice(0,80)),true);
        const Context=window.AudioContext;
        window.AudioContext=class extends Context {constructor(){super();window.testContext=this;}}; void 0;""")
    page.locator(".pad").first.click()
    page.wait_for_timeout(500)
    print("audio diagnostics",page.evaluate("({events:window.events,state:window.testContext?.state, worklet:!!window.testContext?.audioWorklet,status:document.querySelector('#status').textContent})"),flush=True)
    page.wait_for_function("window.probe || document.querySelector('#status').textContent",timeout=12000)
    assert page.evaluate("!!window.probe"), page.locator("#status").inner_text()
    def audio_hit(action):
        page.evaluate("""window.peak=0; window.monitor=setInterval(()=>{
          const v=new Float32Array(probe.fftSize);probe.getFloatTimeDomainData(v);
          for (const x of v) window.peak=Math.max(window.peak,Math.abs(x));
        },4)""")
        action()
        page.wait_for_function("window.peak > 0.001",timeout=3000)
        peak=page.evaluate("clearInterval(window.monitor); window.peak")
        return peak
    page.wait_for_timeout(350)
    print("keyboard peak",audio_hit(lambda:page.keyboard.press("8")))
    page.wait_for_timeout(350)
    print("pad peak",audio_hit(lambda:page.locator(".pad").nth(3).click()))
    page.locator("#language").click()
    assert page.locator("html").get_attribute("lang")=="en"
    print("English title",page.locator("h2").inner_text())
    b.close()
