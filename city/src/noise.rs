//! Repeatable randomness. Uses only `+ - * /`, so every computer gets the same answer.

use serde::Serialize;

fn hash(x: i32, z: i32, layer: u32) -> f64 {
    let mut h = (x as u32).wrapping_mul(0x9E37_79B1)
        ^ (z as u32).wrapping_mul(0x85EB_CA77)
        ^ layer.wrapping_mul(0xC2B2_AE3D);
    h = (h ^ (h >> 15)).wrapping_mul(0x2C1B_3C6D);
    h = (h ^ (h >> 12)).wrapping_mul(0x297A_2D39);
    f64::from(h ^ (h >> 15)) / 4_294_967_296.0
}

/// Smoothly changing values from 0 to 1.
pub fn noise(x: f64, z: f64, layer: u32) -> f64 {
    let (fx, fz) = (x.floor(), z.floor());
    let (ix, iz) = (fx as i32, fz as i32);
    let ease = |t: f64| t * t * (3.0 - 2.0 * t);
    let (u, v) = (ease(x - fx), ease(z - fz));
    let top = mix(hash(ix, iz, layer), hash(ix + 1, iz, layer), u);
    let bottom = mix(hash(ix, iz + 1, layer), hash(ix + 1, iz + 1, layer), u);
    mix(top, bottom, v)
}

/// Large shapes with smaller ones on top, from 0 to 1.
pub fn layered(x: f64, z: f64, layer: u32) -> f64 {
    noise(x, z, layer) * 0.57
        + noise(x * 2.1 + 9.3, z * 2.1 + 3.7, layer + 1) * 0.28
        + noise(x * 4.3 + 1.9, z * 4.3 + 7.1, layer + 2) * 0.15
}

pub fn mix(a: f64, b: f64, t: f64) -> f64 {
    a + (b - a) * t
}

/// Eases from 0 at `a` to 1 at `b`.
pub fn smooth(a: f64, b: f64, x: f64) -> f64 {
    let t = ((x - a) / (b - a)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

/// The save's random numbers.
#[derive(Clone, Serialize)]
pub struct Dice(u32);

impl Dice {
    pub fn new(seed: u32) -> Self {
        // Zero would give zero for ever.
        Self(seed.wrapping_mul(0x9E37_79B1) | 1)
    }

    pub fn roll(&mut self) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 17;
        self.0 ^= self.0 << 5;
        self.0 >> 4
    }

    /// From `low` up to, but not including, `high`.
    pub fn between(&mut self, low: i32, high: i32) -> i32 {
        low + (self.roll() % (high - low).max(1) as u32) as i32
    }

    pub fn part(&mut self) -> f64 {
        f64::from(self.roll()) / 268_435_456.0
    }
}
