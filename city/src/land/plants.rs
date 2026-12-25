//! Where trees grow before anyone builds.

use super::{Grid, from_river, inland};
use crate::highway::Highway;
use crate::noise::{Dice, layered, smooth};

/// Metres between places where a tree may stand.
const APART: i32 = 13;
const CLEAR_OF_ROAD: f64 = 24.0;

/// The picture knows these by their order.
#[derive(Clone, Copy, PartialEq)]
pub enum Kind {
    Shade,
    Tall,
    Palm,
    Shrub,
}

pub struct Tree {
    pub x: f64,
    pub y: f64,
    pub z: f64,
    pub kind: Kind,
    /// 1 is an ordinary full-grown tree.
    pub size: f64,
}

pub fn scatter(ground: &Grid, highway: &Highway, half: i32) -> Vec<Tree> {
    let road = near_road(highway, half);
    let mut dice = Dice::new(4100);
    let mut trees = Vec::new();
    let steps = half / APART;
    for j in -steps..steps {
        for i in -steps..steps {
            // Roll the same number of times everywhere, so one change does not move every tree.
            let x = (f64::from(i) + dice.part()) * f64::from(APART);
            let z = (f64::from(j) + dice.part()) * f64::from(APART);
            let (chance, choice, size) = (dice.part(), dice.part(), 0.72 + dice.part() * 0.6);
            let Some(y) = ground.height(x, z) else {
                continue;
            };
            let coast = inland(x, z);
            if y < 0.7 || coast < 45.0 || road.is_near(x, z) {
                continue;
            }
            let woods = smooth(0.52, 0.62, layered(x / 360.0, z / 360.0, 60));
            let hills = smooth(25.0, 70.0, y) * 0.35;
            let bank = 0.4 * (1.0 - smooth(25.0, 60.0, from_river(x, z)));
            if chance > (0.022 + woods * 0.72 + hills + bank).min(0.85) {
                continue;
            }
            let by_water = coast < 330.0 || (bank > 0.1 && z > 0.0);
            let kind = match choice {
                c if by_water && c < 0.55 => Kind::Palm,
                c if c < 0.62 => Kind::Shade,
                c if c < 0.8 => Kind::Tall,
                _ => Kind::Shrub,
            };
            trees.push(Tree {
                x,
                y,
                z,
                kind,
                size,
            });
        }
    }
    trees
}

/// Squares of ground that the road passes close to.
struct NearRoad {
    half: f64,
    across: usize,
    points: Vec<Vec<(f64, f64)>>,
}

const SQUARE: f64 = 50.0;

fn near_road(highway: &Highway, half: i32) -> NearRoad {
    let half = f64::from(half);
    let across = (half * 2.0 / SQUARE) as usize;
    let mut near = NearRoad {
        half,
        across,
        points: vec![Vec::new(); across * across],
    };
    for point in &highway.points {
        for (dx, dz) in [(-1.0, -1.0), (1.0, -1.0), (-1.0, 1.0), (1.0, 1.0)] {
            let corner = (point.x + dx * CLEAR_OF_ROAD, point.z + dz * CLEAR_OF_ROAD);
            if let Some(square) = near.square(corner.0, corner.1) {
                near.points[square].push((point.x, point.z));
            }
        }
    }
    near
}

impl NearRoad {
    fn square(&self, x: f64, z: f64) -> Option<usize> {
        let inside = x.abs() < self.half && z.abs() < self.half;
        inside.then(|| {
            let (i, j) = ((x + self.half) / SQUARE, (z + self.half) / SQUARE);
            j as usize * self.across + i as usize
        })
    }

    fn is_near(&self, x: f64, z: f64) -> bool {
        self.square(x, z).is_none_or(|square| {
            self.points[square].iter().any(|(px, pz)| {
                let (dx, dz) = (x - px, z - pz);
                dx * dx + dz * dz < CLEAR_OF_ROAD * CLEAR_OF_ROAD
            })
        })
    }
}
