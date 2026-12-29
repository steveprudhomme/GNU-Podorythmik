#include "DistrhoPlugin.hpp"
#include "Engine.hpp"
#include "Version.hpp"
#include <chrono>
START_NAMESPACE_DISTRHO
class Instrument final : public Plugin {
    podo::Engine engine{getSampleRate(), static_cast<unsigned>(std::chrono::steady_clock::now().time_since_epoch().count())};
public:
    Instrument() : Plugin(0, 0, 0) {}
    const char* getLabel() const override { return "Podorythmik"; }
    const char* getMaker() const override { return "Steve Prud'Homme"; }
    const char* getLicense() const override { return "GPL-3.0-only"; }
    uint32_t getVersion() const override { return PODO_VERSION; }
    void activate() override { engine.prepare(getSampleRate()); }
    void run(const float**, float** out, uint32_t frames, const MidiEvent* events, uint32_t count) override {
        uint32_t start = 0;
        for (uint32_t i = 0; i < count; ++i) {
            const auto& event = events[i];
            if (event.frame < start || event.frame >= frames || event.size != 3) continue;
            if ((event.data[0] & 0xf0) != 0x90) continue;
            engine.render(out[0] + start, out[1] + start, event.frame - start);
            engine.strike(event.data[1], event.data[2]);
            start = event.frame;
        }
        engine.render(out[0] + start, out[1] + start, frames - start);
    }
};
Plugin* createPlugin() { return new Instrument(); }
END_NAMESPACE_DISTRHO
