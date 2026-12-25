//! The calendar and the speed of play.

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::data::Time;

#[derive(Clone, Copy, Debug, Default, Deserialize, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export)]
pub enum Speed {
    Paused,
    /// A new game opens with the highway already moving.
    #[default]
    Normal,
    Fast,
    Fastest,
}

/// Counted from 1, as a player reads it.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, TS)]
#[ts(export)]
pub struct Date {
    pub day: u32,
    pub month: u32,
    pub year: u32,
}

#[derive(Default, Serialize)]
pub struct Clock {
    pub steps: u32,
    pub speed: Speed,
}

impl Clock {
    /// Returns true when a new day begins.
    pub fn step(&mut self, time: &Time) -> bool {
        if self.speed == Speed::Paused {
            return false;
        }
        self.steps += 1;
        self.steps.is_multiple_of(time.steps_per_day)
    }

    pub fn date(&self, time: &Time) -> Date {
        let days = self.steps / time.steps_per_day;
        let months = days / time.days_per_month;
        Date {
            day: days % time.days_per_month + 1,
            month: months % time.months_per_year + 1,
            year: months / time.months_per_year + 1,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::data::World;

    fn date_after(steps: u32) -> Date {
        let clock = Clock {
            steps,
            speed: Speed::Normal,
        };
        clock.date(&World::load().unwrap().time)
    }

    #[test]
    fn time_stands_still_while_paused() {
        let mut clock = Clock {
            speed: Speed::Paused,
            ..Clock::default()
        };
        assert!(!clock.step(&World::load().unwrap().time));
        assert_eq!(clock.steps, 0);
    }

    #[test]
    fn days_roll_into_months_and_years() {
        let date = |day, month, year| Date { day, month, year };
        assert_eq!(date_after(0), date(1, 1, 1));
        assert_eq!(date_after(119), date(1, 1, 1));
        assert_eq!(date_after(120), date(2, 1, 1));
        assert_eq!(date_after(120 * 30), date(1, 2, 1));
        assert_eq!(date_after(120 * 30 * 12), date(1, 1, 2));
    }
}
