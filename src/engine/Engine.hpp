#pragma once
#include <array>
#include <cstddef>
#include <cstdint>
#include <random>

namespace podo {
class Engine {
public:
    explicit Engine(double rate, unsigned seed = 1);
    void reset() noexcept;
    void prepare(double rate);
    void strike(unsigned note, unsigned velocity) noexcept;
    void render(float* left, float* right, unsigned frames) noexcept;

private:
    static constexpr unsigned length = 2048;
    using Sample = std::array<float, length>;
    // Stable addresses for all voices throughout the engine's lifetime.
    std::array<std::array<std::array<Sample, 3>, 2>, 8> bank{};
    struct Voice {
        const Sample* sample{};
        double position{};
        float gain{}, pan{};
        const std::int16_t* stereo{};
        unsigned frames{};
        double increment{};
    };
    std::array<Voice, 16> voices{};
    std::array<std::array<unsigned, 2>, 8> rotation{};
    struct Bag {
        std::array<unsigned, 8> order{};
        unsigned remaining{};
        unsigned last{8};
    };
    std::array<Bag, 3> bags{};
    std::minstd_rand rng;
    unsigned draw(unsigned gesture) noexcept;
    unsigned nextVoice{};
    double step{};
};
}
