"""Check the stereo worklet graph through Chrome's normal WebDriver session."""
import sys
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait

options = webdriver.ChromeOptions()
options.add_argument("--headless=new")
options.add_argument("--no-sandbox")
with webdriver.Chrome(options=options) as browser:
    browser.get(sys.argv[1])
    wait = WebDriverWait(browser, 15, poll_frequency=0.04)
    pads = wait.until(lambda driver: driver.find_elements(By.CSS_SELECTOR, ".pad"))
    assert [pad.find_element(By.TAG_NAME, "span").text for pad in pads] == [
        "Pied droit avant", "Pied gauche", "Pied droit arrière"
    ]
    browser.execute_script("""
        const connect = AudioWorkletNode.prototype.connect;
        AudioWorkletNode.prototype.connect = function(dest) {
          const probe = this.context.createAnalyser();
          const values = new Float32Array(probe.fftSize);
          connect.call(this, probe);
          probe.connect(dest);
          window.peak = 0;
          setInterval(() => {
            probe.getFloatTimeDomainData(values);
            for (const x of values) window.peak = Math.max(window.peak, Math.abs(x));
          }, 4);
          return dest;
        };
    """)
    browser.execute_script("""
        window.auditions = [];
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function(time) {
          const samples = this.buffer.getChannelData(0);
          window.auditions.push([time, samples.some(x => Math.abs(x) > .002)]);
          return start.call(this, time);
        };
    """)
    compare = browser.find_elements(By.CSS_SELECTOR, "#compare-buttons button")
    assert len(compare) == 3
    for i, button in enumerate(compare):
        button.click()
        wait.until(lambda d: d.execute_script("return window.auditions.length") == 2*(i+1))
    entries = browser.execute_script("return window.auditions")
    assert all(hit[1] for hit in entries)
    assert all(abs(entries[i+1][0]-entries[i][0]-.9) < .001 for i in (0, 2, 4))
    pads[0].click()
    wait.until(lambda d: d.execute_script("return window.peak > .001"))
    print("Pad peak", browser.execute_script("return window.peak"))
    browser.execute_async_script("setTimeout(arguments[0], 800)")
    browser.execute_script("window.peak = 0")
    browser.find_element(By.TAG_NAME, "body").send_keys("3")
    wait.until(lambda d: d.execute_script("return window.peak > .001"))
    print("Keyboard peak", browser.execute_script("return window.peak"))
    browser.find_element(By.ID, "language").click()
    assert browser.find_element(By.TAG_NAME, "html").get_attribute("lang") == "en"
    transport = browser.find_element(By.ID, "transport")
    tempo = browser.find_element(By.ID, "tempo")
    assert tempo.get_property("value") == "133"
    tempo.send_keys(Keys.HOME)
    field = browser.find_element(By.ID, "tempo-value")
    assert field.get_property("value") == "40"
    transport.click()
    wait.until(lambda d: transport.get_attribute("aria-pressed") == "true")
    tempo.send_keys(Keys.ARROW_RIGHT)
    assert field.get_property("value") == "41"
    field.send_keys(Keys.CONTROL, "a")
    field.send_keys("123", Keys.ENTER)
    assert tempo.get_property("value") == "123"
    assert transport.get_attribute("aria-pressed") == "true"
    for pad in pads:
        wait.until(lambda d: "hit" in pad.get_attribute("class").split())
    browser.find_element(By.ID, "tempo-default").click()
    assert tempo.get_property("value") == "133"
    assert transport.get_attribute("aria-pressed") == "true"
    assert field.get_property("value") == "133"
    source = browser.find_element(By.ID, "source")
    assert source.get_property("value") == "takes"
    for mode in ("modal", "takes"):
        source.find_element(By.CSS_SELECTOR, f"option[value='{mode}']").click()
        assert source.get_property("value") == mode
        assert transport.get_attribute("aria-pressed") == "true"
        for pad in pads:
            wait.until(lambda d: "hit" in pad.get_attribute("class").split())
    human = browser.find_element(By.ID, "humanize")
    intensity = browser.find_element(By.ID, "intensity")
    assert not intensity.is_enabled()
    human.click()
    assert human.get_attribute("aria-pressed") == "true" and intensity.is_enabled()
    intensity.send_keys(Keys.END)
    room = browser.find_element(By.ID, "room")
    room.send_keys(Keys.END)
    assert browser.find_element(By.ID, "room-value").text == "100 %"
    assert transport.get_attribute("aria-pressed") == "true"
    room.send_keys(Keys.HOME)
    human.click()
    assert not intensity.is_enabled()
    transport.click()
    wait.until(lambda d: transport.get_attribute("aria-pressed") == "false")
