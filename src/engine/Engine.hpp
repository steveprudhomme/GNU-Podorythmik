#pragma once
#include <array>
#include <cstddef>

namespace podo {
class Engine {
public:
    explicit Engine(double rate);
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
    };
    std::array<Voice, 16> voices{};
    std::array<std::array<unsigned, 2>, 8> rotation{};
    unsigned nextVoice{};
    double step{};
};
}
