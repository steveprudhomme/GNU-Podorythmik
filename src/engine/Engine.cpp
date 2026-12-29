#include "Engine.hpp"
#include <cmath>

namespace podo {
Engine::Engine(double rate) {
    // Synthetic calibration taps at 24 kHz. Build once, outside the audio callback.
    for (unsigned key = 0; key < bank.size(); ++key) {
        for (unsigned layer = 0; layer < 2; ++layer) {
            for (unsigned take = 0; take < 3; ++take) {
                auto& sample = bank[key][layer][take];
                double frequency = 128 + 75 * (key / 2) + 8 * (key % 2) + 5 * take;
                for (unsigned i = 0; i < length; ++i) {
                    double phase = 6.28318530718 * frequency * i / 24000;
                    double body = std::sin(phase) + (0.15 + 0.2 * layer) * std::sin(3.7 * phase);
                    sample[i] = static_cast<float>(0.18 * body * std::exp(-static_cast<double>(i) / 330.0));
                }
            }
        }
    }
    prepare(rate);
}
void Engine::prepare(double rate) {
    step = 24000.0 / (rate > 0 ? rate : 48000.0);
    reset();
}
void Engine::reset() noexcept {
    voices = {};
    rotation = {};
    nextVoice = 0;
}
void Engine::strike(unsigned note, unsigned velocity) noexcept {
    if (note < 36 || note > 43 || velocity == 0 || velocity > 127) return;
    unsigned key = note - 36;
    unsigned layer = velocity >= 80;
    auto& take = rotation[key][layer];
    // Cyclic voice stealing bounds the work even when all voices are active.
    voices[nextVoice] = {&bank[key][layer][take], 0, velocity / 127.0f, key % 2 ? 0.58f : 0.42f};
    nextVoice = (nextVoice + 1) % voices.size();
    take = (take + 1) % 3;
}
void Engine::render(float* left, float* right, unsigned frames) noexcept {
    for (unsigned i = 0; i < frames; ++i) {
        float l = 0, r = 0;
        for (auto& voice : voices) {
            if (!voice.sample) continue;
            auto index = static_cast<unsigned>(voice.position);
            auto& sample = *voice.sample;
            float fraction = static_cast<float>(voice.position - index);
            float value = sample[index] + fraction * (sample[index + 1] - sample[index]);
            l += value * voice.gain * (1 - voice.pan);
            r += value * voice.gain * voice.pan;
            voice.position += step;
            if (voice.position >= length - 1) voice.sample = nullptr;
        }
        left[i] = l;
        right[i] = r;
    }
}
}
