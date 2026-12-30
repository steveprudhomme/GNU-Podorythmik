#include "Engine.hpp"
#include <cmath>
#include <algorithm>
#include "Jette.hpp"

namespace podo {
Engine::Engine(double rate, unsigned seed) : expressionRng(seed ^ 7919u), rng(seed) {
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
    rate = rate > 0 ? rate : 48000;
    step = 24000.0 / rate;
    // Damped rotations model one board. Modal weights and decay were fitted to early band energies in the Jetté takes.
    constexpr double hz[] = {92, 124, 198, 505, 626, 716, 880, 1550, 2650};
    constexpr double decaySeconds[] = {.1104, .1248, .084, .0576, .0456, .0384, .0288, .024, .0168};
    for (unsigned i = 0; i < board.size(); ++i) {
        const double radius = std::exp(-1 / (rate * decaySeconds[i]));
        const double angle = 6.28318530718 * hz[i] / rate;
        board[i].cosine = radius * std::cos(angle);
        board[i].sine = radius * std::sin(angle);
    }
    tailLength = static_cast<unsigned>(std::ceil(rate * .8));
    contactDecay = static_cast<float>(std::exp(-1 / (rate * .0018)));
    constexpr double seconds[] = {0.0113, 0.0179, 0.0237, 0.0311};
    for (unsigned i = 0; i < delays.size(); ++i) {
        auto& d = delays[i];
        d.length = static_cast<unsigned>(std::clamp(std::round(rate * seconds[i]), 1.0, double(d.buffer.size())));
        d.feedback = static_cast<float>(std::pow(0.001, d.length / (rate * 0.36)));
    }
    smoothing = static_cast<float>(1 - std::exp(-1 / (rate * 0.010)));
    damping = static_cast<float>(1 - std::exp(-6.28318530718 * 4200 / rate));
    reset();
}
void Engine::setExpression(float human, float room) noexcept {
    humanAmount = std::clamp(human, 0.0f, 1.0f);
    roomTarget = std::clamp(room, 0.0f, 1.0f);
}
void Engine::reset() noexcept {
    roomMix = roomTarget;
    for (auto& d : delays) {
        d.buffer.fill(0);
        d.filtered = 0;
        d.pos = 0;
    }
    for (auto& mode : board) mode.x = mode.y = 0;
    contact = 0;
    boardFrames = 0;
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
    if (humanAmount > 0) {
        // Difference of independent draws yields small changes more often than extremes.
        const double first = expressionRng();
        const double variation = (first - expressionRng()) / expressionRng.max();
        velocity = static_cast<unsigned>(std::clamp(int(velocity) +
            int(std::lround(4 * humanAmount * variation)), 1, 127));
    }
    const bool gesture = note >= 60 && note <= 62;
    if (gesture && modalEnabled) {
        // Contact position changes how much energy enters each board mode.
        constexpr float coupling[3][9] = {
            {0, .083f, 0, .282f, 0, 0, 0, .068f, 0},
            {0, .062f, 0, .183f, 0, 0, 0, .160f, 0},
            {.027f, .025f, .005f, .140f, .003f, 0, 0, .138f, .084f}
        };
        constexpr float hardness[] = {.122f, .152f, .108f};
        const unsigned foot = note - 60;
        const float gain = velocity / 127.f;
        for (unsigned i = 0; i < board.size(); ++i)
            board[i].y -= gain * coupling[foot][i];
        contact += hardness[foot] * gain * gain;
        boardFrames = tailLength;
        return;
    }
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
        if (boardFrames) {
            --boardFrames;
            noiseState = 1664525u * noiseState + 1013904223u;
            float wood = contact * (float(noiseState >> 8) / 8388608.f - 1.f);
            contact = contact < 1e-12f ? 0.f : contact * contactDecay;
            for (auto& mode : board) {
                const double next = mode.cosine * mode.x - mode.sine * mode.y;
                mode.y = mode.sine * mode.x + mode.cosine * mode.y;
                mode.x = next;
                wood += static_cast<float>(next);
                if (!boardFrames) mode.x = mode.y = 0;
            }
            l += wood;
            r += wood;
        }
        roomMix += smoothing * (roomTarget - roomMix);
        if (roomTarget == 0 && roomMix < 1e-6f) roomMix = 0;
        // Read all four damped taps before updating the delay network.
        float taps[4], sum = 0;
        for (unsigned n = 0; n < 4; ++n) {
            auto& d = delays[n];
            d.filtered += damping * (d.buffer[d.pos] - d.filtered);
            if (std::abs(d.filtered) < 1e-16f) d.filtered = 0;
            taps[n] = d.filtered;
            sum += taps[n];
        }
        for (unsigned n = 0; n < 4; ++n) {
            auto& d = delays[n];
            // Householder scattering: each output receives half the sum minus its own tap.
            const float input = n % 2 ? r : l;
            d.buffer[d.pos] = 0.4f * input + d.feedback * (0.5f * sum - taps[n]);
            if (++d.pos == d.length) d.pos = 0;
        }
        l += roomMix * (taps[0] + taps[2]);
        r += roomMix * (taps[1] + taps[3]);
        left[i] = l;
        right[i] = r;
    }
}
}
