//! The shape of the land: a plain between hills and the sea, with a river across it.

mod plants;

use crate::data::Map;
use crate::highway::Highway;
use crate::noise::{layered, mix, noise, smooth};
pub use plants::Tree;

/// Metres between two height readings on the map.
pub const CELL: i32 = 5;
/// The same for the scenery around it, which is only ever seen from far away.
pub const FAR_CELL: i32 = 40;
/// Metres from the middle to the edge of the scenery.
pub const FAR_HALF: i32 = 6400;

/// Half the width of the strip levelled for the highway.
const LEVELLED: f64 = 19.0;
const LEVELLING_ENDS: f64 = 62.0;

/// Heights in centimetres above the water, in rows from north to south.
pub struct Grid {
    pub cell: i32,
    /// Readings along one side.
    pub across: usize,
    pub heights: Vec<i16>,
}

pub struct Land {
    pub near: Grid,
    pub far: Grid,
    pub highway: Highway,
    pub trees: Vec<Tree>,
}

impl Land {
    pub fn make(map: &Map) -> Self {
        let half = (map.area_metres * map.areas_across / 2) as i32;
        let highway = Highway::lay(untouched);
        let mut near = Grid::fill(CELL, half);
        let mut far = Grid::fill(FAR_CELL, FAR_HALF);
        near.level_for(&highway, LEVELLED, 0.35);
        // Wide cells would cut through the road, so its strip is wider and lower out there.
        far.level_for(&highway, LEVELLED + f64::from(FAR_CELL) * 1.5, 1.6);
        let trees = plants::scatter(&near, &highway, half);
        Self {
            near,
            far,
            highway,
            trees,
        }
    }
}

impl Grid {
    fn fill(cell: i32, half: i32) -> Self {
        let steps = half / cell;
        let line = || (-steps..=steps).map(|i| f64::from(i * cell));
        Self {
            cell,
            across: (steps * 2 + 1) as usize,
            heights: line()
                .flat_map(|z| line().map(move |x| centimetres(untouched(x, z))))
                .collect(),
        }
    }

    fn half(&self) -> f64 {
        f64::from(self.cell) * (self.across - 1) as f64 / 2.0
    }

    /// The height in metres, or none outside the grid.
    pub fn height(&self, x: f64, z: f64) -> Option<f64> {
        let cell = f64::from(self.cell);
        let (x, z) = ((x + self.half()) / cell, (z + self.half()) / cell);
        let end = (self.across - 1) as f64;
        if !(0.0..=end).contains(&x) || !(0.0..=end).contains(&z) {
            return None;
        }
        let (i, j) = (
            (x as usize).min(self.across - 2),
            (z as usize).min(self.across - 2),
        );
        let read = |i: usize, j: usize| f64::from(self.heights[j * self.across + i]) / 100.0;
        let (u, v) = (x - i as f64, z - j as f64);
        Some(mix(
            mix(read(i, j), read(i + 1, j), u),
            mix(read(i, j + 1), read(i + 1, j + 1), u),
            v,
        ))
    }

    /// Cuts and fills the ground so that the road lies on it, except under bridges.
    fn level_for(&mut self, highway: &Highway, flat: f64, below: f64) {
        let ends = flat + LEVELLING_ENDS - LEVELLED;
        let cell = f64::from(self.cell);
        let half = self.half();
        let mut nearest = vec![(f64::MAX, 0.0); self.heights.len()];
        let end = (self.across - 1) as f64;
        for point in highway.points.iter().filter(|point| !point.bridge) {
            let range = |middle: f64| {
                let low = ((middle - ends + half) / cell)
                    .floor()
                    .clamp(0.0, end + 1.0);
                let high = ((middle + ends + half) / cell).floor().clamp(-1.0, end) + 1.0;
                low as usize..high as usize
            };
            for j in range(point.z) {
                for i in range(point.x) {
                    let (dx, dz) = (
                        i as f64 * cell - half - point.x,
                        j as f64 * cell - half - point.z,
                    );
                    let distance = (dx * dx + dz * dz).sqrt();
                    let best = &mut nearest[j * self.across + i];
                    if distance < best.0 {
                        *best = (distance, point.y);
                    }
                }
            }
        }
        for (height, (distance, road)) in self.heights.iter_mut().zip(nearest) {
            if distance < ends {
                let now = f64::from(*height) / 100.0;
                *height = centimetres(mix(road - below, now, smooth(flat, ends, distance)));
            }
        }
    }
}

fn centimetres(metres: f64) -> i16 {
    (metres * 100.0).round() as i16
}

/// Metres inland from the shore. Negative at sea.
fn inland(x: f64, z: f64) -> f64 {
    1380.0 + 420.0 * (noise(x / 900.0, 0.0, 40) - 0.5) + 70.0 * (noise(x / 190.0, 0.0, 41) - 0.5)
        - z
}

fn river_middle(z: f64) -> f64 {
    470.0
        + 620.0 * (noise(z / 760.0 + 0.4, 0.0, 50) - 0.5)
        + 110.0 * (noise(z / 260.0, 0.0, 51) - 0.5)
}

/// Metres from the water's edge of the river. Negative in the river.
fn from_river(x: f64, z: f64) -> f64 {
    let slope = (river_middle(z + 10.0) - river_middle(z - 10.0)) / 20.0;
    let half = 27.0
        + 30.0 * smooth(700.0, 1450.0, z)
        + 30.0 * smooth(-1900.0, -2700.0, z)
        + 9.0 * (noise(z / 140.0, 0.0, 52) - 0.5);
    ((x - river_middle(z)) / (1.0 + slope * slope).sqrt()).abs() - half
}

/// The ground before anything is built, in metres above the water.
fn untouched(x: f64, z: f64) -> f64 {
    let inland = inland(x, z);
    if inland < 0.0 {
        return (inland * 0.07).max(-14.0);
    }
    let plain = 4.0 + 5.0 * layered(x / 520.0, z / 520.0, 10) + 5.0 * smooth(100.0, 1900.0, inland);
    let sides = smooth(2300.0, 4600.0, x.abs()) * smooth(-100.0, -1100.0, z);
    let rise = smooth(-950.0, -3300.0, z).max(sides * 0.8);
    let ridge = 1.0 - (noise(x / 640.0, z / 640.0, 20) * 2.0 - 1.0).abs();
    let hills = 40.0 + 170.0 * ridge * ridge + 80.0 * layered(x / 330.0, z / 330.0, 23);
    let mound = 16.0 * smooth(0.6, 0.85, layered(x / 430.0 + 5.0, z / 430.0, 30));
    let ground = (plain + mound + rise * hills).min(0.2 + inland * 0.05);

    let bank = from_river(x, z);
    if bank < 0.0 {
        return ground.min((bank * 0.3).max(-5.0));
    }
    // Steep at the water, then opening into a valley.
    ground.min(0.1 + bank * 0.24 + bank * bank * 0.0016)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::data::World;
    use std::sync::LazyLock;

    static LAND: LazyLock<Land> = LazyLock::new(|| Land::make(&World::load().unwrap().map));

    #[test]
    fn there_is_a_plain_to_build_on_and_a_river_a_sea_and_hills() {
        let heights = &LAND.near.heights;
        let part = |test: fn(&i16) -> bool| {
            heights.iter().filter(|h| test(h)).count() as f64 / heights.len() as f64
        };
        assert!(part(|h| (200..3000).contains(h)) > 0.5, "too little plain");
        assert!(
            (0.05..0.3).contains(&part(|h| *h < 0)),
            "too much or little water"
        );
        assert!(part(|h| *h > 5000) > 0.03, "no hills");
    }

    #[test]
    fn the_ground_never_pokes_through_the_road() {
        let highway = &LAND.highway;
        for i in 0..highway.points.len() {
            for left in [-12.0, -6.0, 0.0, 6.0, 12.0] {
                let [x, y, z] = highway.pose(i as f64 * 8.0, left).at;
                if let Some(ground) = LAND.near.height(x, z) {
                    assert!(
                        ground < y,
                        "ground is {ground:.2}, road is {y:.2} at {x:.0}, {z:.0}"
                    );
                }
            }
        }
    }

    #[test]
    fn trees_stand_on_dry_land_away_from_the_road() {
        assert!(
            (8_000..40_000).contains(&LAND.trees.len()),
            "{}",
            LAND.trees.len()
        );
        for tree in &LAND.trees {
            assert!(LAND.near.height(tree.x, tree.z).unwrap() > 0.5);
        }
        for point in LAND.highway.points.iter().filter(|p| p.x.abs() < 2000.0) {
            for tree in &LAND.trees {
                let (dx, dz) = (tree.x - point.x, tree.z - point.z);
                assert!(dx * dx + dz * dz > 20.0 * 20.0);
            }
        }
    }
}
