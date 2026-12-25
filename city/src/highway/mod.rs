//! The highway that crosses the land at the start.

use crate::data::HighwaySizes;
use crate::noise::mix;

/// Metres between two points of the line.
pub const SPACING: f64 = 8.0;
const STEEPEST: f64 = 0.03;
const BRIDGE_CLEARANCE: f64 = 9.0;
/// How many points past the water a bridge may reach.
const BANK_POINTS: usize = 12;
/// Where the line goes, in metres east and south of the middle of the map.
const COURSE: [(f64, f64); 12] = [
    (-7200.0, 330.0),
    (-5600.0, 210.0),
    (-3700.0, 40.0),
    (-2300.0, 190.0),
    (-1250.0, 440.0),
    (-350.0, 330.0),
    (450.0, 60.0),
    (1300.0, 120.0),
    (2300.0, -60.0),
    (3700.0, 90.0),
    (5600.0, -120.0),
    (7200.0, -60.0),
];

#[derive(Clone, Copy)]
pub struct Point {
    pub x: f64,
    pub y: f64,
    pub z: f64,
    /// True where the road stands on piers.
    pub bridge: bool,
}

pub struct Highway {
    pub points: Vec<Point>,
}

/// A place on the road and the way it faces there.
pub struct Pose {
    pub at: [f64; 3],
    pub facing: [f64; 3],
}

impl Highway {
    pub fn lay(ground: impl Fn(f64, f64) -> f64) -> Self {
        let line = course();
        let raw: Vec<f64> = line.iter().map(|(x, z)| ground(*x, *z)).collect();
        let mut level: Vec<f64> = raw
            .iter()
            .map(|y| {
                if *y < 1.0 {
                    BRIDGE_CLEARANCE
                } else {
                    (y + 0.5).max(2.5)
                }
            })
            .collect();
        // Raise the approaches until nothing is too steep, then round the edges off.
        let most = STEEPEST * SPACING;
        for i in 1..level.len() {
            level[i] = level[i].max(level[i - 1] - most);
        }
        for i in (1..level.len()).rev() {
            level[i - 1] = level[i - 1].max(level[i] - most);
        }
        for _ in 0..3 {
            level = level
                .iter()
                .enumerate()
                .map(|(i, _)| {
                    let near = &level[i.saturating_sub(6)..(i + 7).min(level.len())];
                    near.iter().sum::<f64>() / near.len() as f64
                })
                .collect();
        }
        let by_water = |i: usize| {
            let near = &raw[i.saturating_sub(BANK_POINTS)..(i + BANK_POINTS).min(raw.len())];
            near.iter().any(|y| *y < 1.0)
        };
        let points = (0..line.len())
            .map(|i| Point {
                x: line[i].0,
                y: level[i],
                z: line[i].1,
                // A dry hollow is filled in. Only water gets a bridge.
                bridge: level[i] - raw[i] > 4.5 && by_water(i),
            })
            .collect();
        Self { points }
    }

    pub fn length(&self) -> f64 {
        (self.points.len() - 1) as f64 * SPACING
    }

    /// `along` is metres from the west end, `left` is metres to the left of someone facing east.
    pub fn pose(&self, along: f64, left: f64) -> Pose {
        let last = self.points.len() - 2;
        let place = (along / SPACING).max(0.0);
        let i = (place as usize).min(last);
        let t = place - i as f64;
        let ([ax, az], [bx, bz]) = (self.heading(i), self.heading(i + 1));
        let (dx, dz) = unit(mix(ax, bx, t), mix(az, bz, t));
        let (a, b) = (self.points[i], self.points[i + 1]);
        let slope = (b.y - a.y) / SPACING;
        Pose {
            at: [
                mix(a.x, b.x, t) + dz * left,
                mix(a.y, b.y, t),
                mix(a.z, b.z, t) - dx * left,
            ],
            facing: [dx, slope, dz],
        }
    }

    fn heading(&self, i: usize) -> [f64; 2] {
        let a = self.points[i.saturating_sub(1)];
        let b = self.points[(i + 1).min(self.points.len() - 1)];
        let (dx, dz) = unit(b.x - a.x, b.z - a.z);
        [dx, dz]
    }
}

/// Metres from the middle of the road to the middle of a lane. Lane 0 is the slow one.
pub fn lane_middle(sizes: &HighwaySizes, lane: usize) -> f64 {
    let from_median = if lane == 0 { 1.5 } else { 0.5 };
    sizes.median_half + sizes.inner_shoulder + sizes.lane_width * from_median
}

fn unit(x: f64, z: f64) -> (f64, f64) {
    let length = (x * x + z * z).sqrt().max(1e-9);
    (x / length, z / length)
}

/// A smooth line through the course, cut into equal lengths.
fn course() -> Vec<(f64, f64)> {
    let mut line = vec![COURSE[1]];
    let mut last = COURSE[1];
    let mut wanted = SPACING;
    for four in COURSE.windows(4) {
        for k in 1..=2000 {
            let t = f64::from(k) / 2000.0;
            let curve = |a: f64, b: f64, c: f64, d: f64| {
                0.5 * (2.0 * b
                    + (c - a) * t
                    + (2.0 * a - 5.0 * b + 4.0 * c - d) * t * t
                    + (3.0 * b - a - 3.0 * c + d) * t * t * t)
            };
            let next = (
                curve(four[0].0, four[1].0, four[2].0, four[3].0),
                curve(four[0].1, four[1].1, four[2].1, four[3].1),
            );
            let (dx, dz) = (next.0 - last.0, next.1 - last.1);
            let length = (dx * dx + dz * dz).sqrt();
            if length >= wanted {
                let part = wanted / length;
                line.push((mix(last.0, next.0, part), mix(last.1, next.1, part)));
                wanted += SPACING - length;
            } else {
                wanted -= length;
            }
            last = next;
        }
    }
    line
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Flat land with a river 80 m wide.
    fn sample() -> Highway {
        Highway::lay(|x, _| if x.abs() < 40.0 { -4.0 } else { 5.0 })
    }

    #[test]
    fn points_are_evenly_spaced_and_never_too_steep() {
        for pair in sample().points.windows(2) {
            let (dx, dz) = (pair[1].x - pair[0].x, pair[1].z - pair[0].z);
            assert!(((dx * dx + dz * dz).sqrt() - SPACING).abs() < 0.05);
            assert!((pair[1].y - pair[0].y).abs() <= STEEPEST * SPACING + 1e-9);
        }
    }

    #[test]
    fn it_bridges_water_and_nothing_else() {
        for point in sample().points {
            if point.x.abs() < 40.0 {
                assert!(point.bridge && point.y > 6.0);
            }
            if point.x.abs() > 400.0 {
                assert!(!point.bridge);
            }
        }
    }
}
