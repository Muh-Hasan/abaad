//! Vehicles passing through on the highway. They follow their lane and keep their distance.

use serde::Serialize;

use crate::data::HighwaySizes;
use crate::data::Vehicle as Kind;
use crate::highway::{Highway, lane_middle};
use crate::noise::Dice;

/// Metres of highway with traffic on it. The ends are lost in the haze.
const BUSY_LENGTH: f64 = 7600.0;
const LANES: usize = 4;
/// Millimetres kept clear behind a stopped vehicle.
const SMALLEST_GAP: i32 = 2500;
/// How hard anyone brakes, in mm per second per second.
const BRAKING: f64 = 4500.0;
/// Seconds a driver needs to react.
const REACTION: f64 = 1.0;

/// Whole millimetres, so that every computer agrees.
#[derive(Serialize)]
struct Vehicle {
    id: u32,
    kind: u8,
    tint: u8,
    /// How far the front has come.
    front: i32,
    /// Millimetres a second.
    speed: i32,
}

#[derive(Serialize)]
pub struct Traffic {
    /// Two lanes east, then two lanes west. The slow lane comes first, and the leader of each lane too.
    lanes: [Vec<Vehicle>; LANES],
    /// Steps until the next vehicle in each lane.
    next: [i32; LANES],
    next_id: u32,
    dice: Dice,
}

impl Traffic {
    pub fn start(kinds: &[Kind]) -> Self {
        let mut traffic = Self {
            lanes: Default::default(),
            next: [5; LANES],
            next_id: 0,
            dice: Dice::new(2026),
        };
        for lane in 0..LANES {
            let mut front = end() - traffic.dice.between(2_000, 40_000);
            while front > 12_000 {
                let vehicle = traffic.choose(lane, front, kinds);
                front -= kinds[usize::from(vehicle.kind)].length_mm
                    + traffic.dice.between(24_000, 88_000);
                traffic.lanes[lane].push(vehicle);
            }
        }
        traffic
    }

    pub fn step(&mut self, kinds: &[Kind], steps_per_second: u32) {
        let second = f64::from(steps_per_second);
        for lane in &mut self.lanes {
            let mut ahead: Option<(i32, i32)> = None;
            for vehicle in lane.iter_mut() {
                let kind = &kinds[usize::from(vehicle.kind)];
                let mut speed = (f64::from(vehicle.speed) + f64::from(kind.pick_up) / second)
                    .min(f64::from(kind.speed));
                if let Some((back, leader)) = ahead {
                    speed = speed.min(safe_speed(back - vehicle.front - SMALLEST_GAP, leader));
                }
                vehicle.speed = speed as i32;
                vehicle.front += (speed / second) as i32;
                ahead = Some((vehicle.front - kind.length_mm, vehicle.speed));
            }
            if lane.first().is_some_and(|first| first.front > end()) {
                lane.remove(0);
            }
        }
        for lane in 0..LANES {
            self.next[lane] -= 1;
            let room = self.lanes[lane]
                .last()
                .is_none_or(|last| last.front - kinds[usize::from(last.kind)].length_mm > 32_000);
            if self.next[lane] <= 0 && room {
                let vehicle = self.choose(lane, 10_000, kinds);
                self.lanes[lane].push(vehicle);
                self.next[lane] = self.dice.between(18, 62);
            }
        }
    }

    fn choose(&mut self, lane: usize, front: i32, kinds: &[Kind]) -> Vehicle {
        let share = |kind: &Kind| {
            if lane.is_multiple_of(2) {
                kind.slow_lane
            } else {
                kind.fast_lane
            }
        };
        let mut pick = self.dice.between(0, kinds.iter().map(share).sum());
        let kind = kinds
            .iter()
            .position(|kind| {
                pick -= share(kind);
                pick < 0
            })
            .unwrap_or(0);
        self.next_id += 1;
        Vehicle {
            id: self.next_id,
            kind: kind as u8,
            tint: self.dice.between(0, 256) as u8,
            front,
            speed: kinds[kind].speed * 3 / 4,
        }
    }

    /// Nine numbers for each vehicle: id, kind, tint, the middle of it on the road, and where it faces.
    pub fn poses(&self, highway: &Highway, sizes: &HighwaySizes, kinds: &[Kind]) -> Vec<f32> {
        let starts = (highway.length() - BUSY_LENGTH) / 2.0;
        let mut poses = Vec::new();
        for (index, lane) in self.lanes.iter().enumerate() {
            let (east, offset) = (index < 2, lane_middle(sizes, index % 2));
            for vehicle in lane {
                let middle = vehicle.front - kinds[usize::from(vehicle.kind)].length_mm / 2;
                let along = f64::from(middle) / 1000.0;
                // Everyone drives on the left.
                let (along, left, way) = if east {
                    (starts + along, offset, 1.0)
                } else {
                    (starts + BUSY_LENGTH - along, -offset, -1.0)
                };
                let pose = highway.pose(along, left);
                poses.extend([
                    vehicle.id as f32,
                    f32::from(vehicle.kind),
                    f32::from(vehicle.tint),
                ]);
                poses.extend(pose.at.map(|value| value as f32));
                poses.extend(pose.facing.map(|value| (value * way) as f32));
            }
        }
        poses
    }
}

fn end() -> i32 {
    (BUSY_LENGTH * 1000.0) as i32
}

/// The fastest speed from which a driver can still stop if the one ahead brakes hard.
fn safe_speed(gap: i32, leader: i32) -> f64 {
    let (gap, leader) = (f64::from(gap.max(0)), f64::from(leader));
    let reach = BRAKING * REACTION;
    (reach * reach + leader * leader + 2.0 * BRAKING * gap).sqrt() - reach
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::data::World;

    #[test]
    fn nobody_ever_touches_the_one_ahead() {
        let kinds = World::load().unwrap().vehicles;
        let mut traffic = Traffic::start(&kinds);
        for _ in 0..12_000 {
            traffic.step(&kinds, 10);
            for lane in &traffic.lanes {
                for pair in lane.windows(2) {
                    let back = pair[0].front - kinds[usize::from(pair[0].kind)].length_mm;
                    assert!(back - pair[1].front > 1000, "{back} {}", pair[1].front);
                }
            }
        }
    }

    #[test]
    fn the_highway_stays_busy_without_filling_up() {
        let kinds = World::load().unwrap().vehicles;
        let mut traffic = Traffic::start(&kinds);
        for _ in 0..20_000 {
            traffic.step(&kinds, 10);
        }
        let count: usize = traffic.lanes.iter().map(Vec::len).sum();
        assert!((150..700).contains(&count), "{count} vehicles");
    }

    #[test]
    fn traffic_keeps_left() {
        let world = World::load().unwrap();
        let highway = Highway::lay(|_, _| 5.0);
        let poses =
            Traffic::start(&world.vehicles).poses(&highway, &world.highway, &world.vehicles);
        for pose in poses.chunks(9) {
            let road = highway.points.iter().min_by(|a, b| {
                let far = |p: &crate::highway::Point| (p.x as f32 - pose[3]).abs();
                far(a).total_cmp(&far(b))
            });
            let north = pose[5] < road.unwrap().z as f32;
            assert_eq!(
                north,
                pose[6] > 0.0,
                "eastbound traffic belongs on the north side"
            );
        }
    }
}
