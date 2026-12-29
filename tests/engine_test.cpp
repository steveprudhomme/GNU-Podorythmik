#include "Engine.hpp"
#include <algorithm>
#include <array>
#include <cmath>
int main() {
    podo::Engine engine(24000);
    using Block = std::array<float, 2048>;
    Block right{};
    auto hit = [&](unsigned note, unsigned velocity) {
        Block left{};
        engine.strike(note, velocity);
        engine.render(left.data(), right.data(), left.size());
        return left;
    };
    if (hit(35, 90) != Block{} || hit(36, 0) != Block{}) return 1;
    auto first = hit(36, 79);
    if (first == Block{} || !std::all_of(first.begin(), first.end(),
        [](float x) { return std::isfinite(x) && std::abs(x) < 1; })) return 2;
    auto second = hit(36, 79);
    auto third = hit(36, 79);
    if (first == second || first == third || second == third || first != hit(36, 79)) return 3;
    if (hit(36, 80) == first) return 4;
    engine.reset();
    if (hit(36, 79) != first) return 5;
    auto left = hit(37, 100);
    if (std::abs(left[12]) >= std::abs(right[12])) return 6;
    for (unsigned rate : {44100u, 48000u}) {
        engine.prepare(rate);
        engine.setExpression(0, 0);
        engine.reset();
        auto dry = hit(48, 80);
        engine.reset();
        bool varied = false;
        engine.setExpression(1, 0);
        for (int test = 0; test < 32; ++test) {
            engine.reset();
            const auto take = hit(48, 80);
            auto peak = std::max_element(dry.begin(), dry.end());
            const auto ratio = take[peak - dry.begin()] / *peak;
            if (ratio < 0.9499f || ratio > 1.0501f) return 7;
            varied |= std::abs(ratio - 1.f) > .001f;
        }
        if (!varied) return 8;
        engine.setExpression(0, 1);
        engine.reset();
        engine.strike(36, 100);
        // Synthetic tap lasts 85 ms. Only the room can produce later output.
        Block l{}, r{};
        bool tail = false, stereo = false;
        for (unsigned block = 0; block < 24; ++block) {
            engine.render(l.data(), r.data(), l.size());
            for (unsigned j = 0; j < l.size(); ++j) {
                const double t = (block * l.size() + j) / double(rate);
                if (!std::isfinite(l[j]) || !std::isfinite(r[j])) return 9;
                if (t > .1 && t < .22) {
                    tail |= std::abs(l[j]) > .0001f;
                    stereo |= std::abs(l[j] - r[j]) > .0001f;
                }
                if (t > .8 && std::abs(l[j]) + std::abs(r[j]) > .00001f) return 10;
            }
        }
        if (!tail || !stereo) return 11;
    }
}
