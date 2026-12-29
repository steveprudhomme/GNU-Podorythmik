#include "Engine.hpp"
#include <new>

namespace {
alignas(podo::Engine) unsigned char storage[sizeof(podo::Engine)];
podo::Engine* engine;
float left[128], right[128];
}

extern "C" {
void setup(double rate, unsigned seed) { engine = new (storage) podo::Engine(rate, seed); }
void modal(int enabled) { engine->setModal(enabled != 0); }
void expression(float human, float room) { engine->setExpression(human, room); }
void strike(unsigned note, unsigned velocity) { engine->strike(note, velocity); }
void render(unsigned frames) { engine->render(left, right, frames); }
float* left_buffer() { return left; }
float* right_buffer() { return right; }
}
