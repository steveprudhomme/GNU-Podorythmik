#pragma once
#include <array>
#include <cstddef>
#include <cstdint>
#include <random>

namespace podo {
class Engine {
public:
    explicit Engine(double rate, unsigned seed = 1);
    void setModal(bool enabled) noexcept { modalEnabled = enabled; }
    void setExpression(float human, float room) noexcept;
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
    // Four damped, coupled reflections. Delay storage is fixed before rendering.
    struct Delay {
        std::array<float, 8192> buffer{};
        unsigned length{}, pos{};
        float filtered{}, feedback{};
    };
    std::array<Delay, 4> delays{};
    float humanAmount{}, roomTarget{}, roomMix{}, smoothing{}, damping{};
    std::minstd_rand expressionRng;
    std::minstd_rand rng;
    unsigned draw(unsigned gesture) noexcept;
    struct Mode { double cosine{}, sine{}, x{}, y{}; };
    std::array<Mode, 9> board{};
    bool modalEnabled{};
    struct Contact { double phase{}, step{}, width{}; float gain{}; };
    std::array<Contact, 3> contacts{};
    double binsPerFrame{};
    float noiseForce{};
    unsigned boardFrames{}, tailLength{};
    std::uint32_t noiseState{17};
    unsigned nextVoice{};
    double step{};
};
}
