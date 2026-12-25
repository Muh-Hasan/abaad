//! Every city rule. Knows nothing about browsers.
#![forbid(unsafe_code)]

pub mod data;
pub mod highway;
pub mod land;
mod noise;
pub mod time;
mod traffic;

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use data::World;
use land::Land;
use time::{Clock, Date, Speed};
use traffic::Traffic;

/// What the player asks for.
#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(tag = "type", rename_all = "camelCase")]
#[ts(export)]
pub enum Command {
    SetSpeed { speed: Speed },
}

/// What the screen needs to know has changed.
#[derive(Clone, Debug, PartialEq, Serialize, TS)]
#[serde(tag = "type", rename_all = "camelCase")]
#[ts(export)]
pub enum Change {
    Time { date: Date, speed: Speed },
}

#[derive(Serialize)]
pub struct City {
    #[serde(skip)]
    world: World,
    /// Never changes yet, so it is not part of the mark.
    #[serde(skip)]
    land: Land,
    clock: Clock,
    traffic: Traffic,
    #[serde(skip)]
    changes: Vec<Change>,
}

impl City {
    /// # Errors
    /// Says which value in the data files is wrong.
    pub fn new() -> Result<Self, String> {
        let world = World::load()?;
        let mut city = Self {
            land: Land::make(&world.map),
            clock: Clock::default(),
            traffic: Traffic::start(&world.vehicles),
            world,
            changes: Vec::new(),
        };
        city.report_time();
        Ok(city)
    }

    pub fn command(&mut self, command: &Command) {
        match command {
            Command::SetSpeed { speed } => {
                self.clock.speed = *speed;
                self.report_time();
            }
        }
    }

    /// Runs one step. Does nothing while paused.
    pub fn step(&mut self) {
        if self.clock.speed == Speed::Paused {
            return;
        }
        self.traffic
            .step(&self.world.vehicles, self.world.time.steps_per_second);
        if self.clock.step(&self.world.time) {
            self.report_time();
        }
    }

    pub fn land(&self) -> &Land {
        &self.land
    }

    /// See `Traffic::poses`.
    pub fn vehicle_poses(&self) -> Vec<f32> {
        self.traffic.poses(
            &self.land.highway,
            &self.world.highway,
            &self.world.vehicles,
        )
    }

    pub fn steps_done(&self) -> u32 {
        self.clock.steps
    }

    pub fn take_changes(&mut self) -> Vec<Change> {
        std::mem::take(&mut self.changes)
    }

    /// A short mark of the whole state. Two cities with the same mark are the same city.
    ///
    /// # Errors
    /// Only if the state cannot be written out.
    pub fn mark(&self) -> Result<String, String> {
        let state = serde_json::to_vec(self).map_err(|error| error.to_string())?;
        // FNV-1a, because Rust's own hasher may change between versions.
        let mark = state.iter().fold(0xcbf2_9ce4_8422_2325_u64, |mark, byte| {
            (mark ^ u64::from(*byte)).wrapping_mul(0x0100_0000_01b3)
        });
        Ok(format!("{mark:016x}"))
    }

    fn report_time(&mut self) {
        self.changes.push(Change::Time {
            date: self.clock.date(&self.world.time),
            speed: self.clock.speed,
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn play(steps: u32) -> City {
        let mut city = City::new().unwrap();
        city.command(&Command::SetSpeed {
            speed: Speed::Normal,
        });
        for _ in 0..steps {
            city.step();
        }
        city
    }

    #[test]
    fn setting_the_speed_comes_back_as_a_change() {
        let mut city = City::new().unwrap();
        city.take_changes();
        city.command(&Command::SetSpeed { speed: Speed::Fast });
        let changes = city.take_changes();
        assert!(matches!(
            changes[..],
            [Change::Time {
                speed: Speed::Fast,
                ..
            }]
        ));
        assert!(city.take_changes().is_empty());
    }

    #[test]
    fn only_a_new_day_is_reported_while_time_runs() {
        let mut city = play(119);
        city.take_changes();
        city.step();
        assert_eq!(city.take_changes().len(), 1);
        city.step();
        assert!(city.take_changes().is_empty());
    }

    #[test]
    fn the_same_play_gives_the_same_city() {
        assert_eq!(play(500).mark(), play(500).mark());
        assert_ne!(play(500).mark(), play(501).mark());
    }
}
