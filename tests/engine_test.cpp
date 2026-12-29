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
}
