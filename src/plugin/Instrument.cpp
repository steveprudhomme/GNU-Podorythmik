#include "DistrhoPlugin.hpp"
#include "Engine.hpp"
#include "Version.hpp"
#include <chrono>
#include <atomic>
START_NAMESPACE_DISTRHO
class Instrument final : public Plugin {
    podo::Engine engine{getSampleRate(), static_cast<unsigned>(std::chrono::steady_clock::now().time_since_epoch().count())};
public:
    enum { Humanize, Intensity, Room, Count };
    std::atomic<float> settings[Count]{{0.f}, {50.f}, {0.f}};
    Instrument() : Plugin(Count, 0, 0) {}
    void initParameter(uint32_t index, Parameter& param) override {
        const char* names[] = {"Humanize", "Humanize intensity", "Room ambience"};
        const char* symbols[] = {"humanize", "human_intensity", "room_ambience"};
        param.name = names[index];
        param.symbol = symbols[index];
        param.hints = kParameterIsAutomatable;
        param.ranges.max = index == Humanize ? 1.f : 100.f;
        param.ranges.def = index == Intensity ? 50.f : 0.f;
        if (index == Humanize) param.hints |= kParameterIsBoolean;
        else param.unit = "%";
    }
    float getParameterValue(uint32_t index) const override {
        return settings[index].load(std::memory_order_relaxed);
    }
    void setParameterValue(uint32_t index, float value) override {
        settings[index].store(value, std::memory_order_relaxed);
    }
    const char* getLabel() const override { return "Podorythmik"; }
    const char* getMaker() const override { return "Steve Prud'Homme"; }
    const char* getLicense() const override { return "GPL-3.0-only"; }
    uint32_t getVersion() const override { return PODO_VERSION; }
    void activate() override { engine.prepare(getSampleRate()); }
    void run(const float**, float** out, uint32_t frames, const MidiEvent* events, uint32_t count) override {
        engine.setExpression(getParameterValue(Humanize) >= 0.5f ? getParameterValue(Intensity) / 100.f : 0.f,
                             getParameterValue(Room) / 100.f);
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
