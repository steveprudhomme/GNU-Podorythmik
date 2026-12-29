#include "Engine.hpp"
#include <cmath>
#include "Jette.hpp"

namespace podo {
Engine::Engine(double rate, unsigned seed) : rng(seed) {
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
    bags = {};
    nextVoice = 0;
}
unsigned Engine::draw(unsigned gesture) noexcept {
    auto& bag = bags[gesture];
    const auto& pool = recordings::pools[gesture];
    if (bag.remaining == 0) {
        for (unsigned i = 0; i < pool.count; ++i) bag.order[i] = i;
        for (unsigned n = pool.count; n > 1; --n)
            std::swap(bag.order[n - 1], bag.order[rng() % n]);
        // Consume from the end. Avoid repeating the last strike across refills.
        if (bag.order[pool.count - 1] == bag.last)
            std::swap(bag.order[pool.count - 1], bag.order[rng() % (pool.count - 1)]);
        bag.remaining = pool.count;
    }
    bag.last = bag.order[--bag.remaining];
    return pool.takes[bag.last];
}
void Engine::strike(unsigned note, unsigned velocity) noexcept {
    if (velocity == 0 || velocity > 127) return;
    const bool gesture = note >= 60 && note <= 62;
    if (gesture || (note >= 48 && note <= 56)) {
        const auto& take = recordings::bank[gesture ? draw(note - 60) : note - 48];
        voices[nextVoice] = {nullptr, 0, velocity / (127.0f * 32768.0f), 0,
                             take.pcm, take.frames, step * (44100.0 / 24000.0)};
        nextVoice = (nextVoice + 1) % voices.size();
        return;
    }
    if (note < 36 || note > 43) return;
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
            if (voice.stereo) {
                const unsigned index = static_cast<unsigned>(voice.position);
                const unsigned next = index + 1 < voice.frames ? index + 1 : index;
                const float fraction = static_cast<float>(voice.position - index);
                auto read = [&](unsigned channel) {
                    const float a = voice.stereo[2 * index + channel];
                    const float b = voice.stereo[2 * next + channel];
                    return voice.gain * (a + fraction * (b - a));
                };
                l += read(0);
                r += read(1);
                voice.position += voice.increment;
                if (voice.position >= voice.frames) voice.stereo = nullptr;
                continue;
            }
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
