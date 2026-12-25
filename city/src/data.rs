//! Reads and checks the files in `data/`.

use serde::Deserialize;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct World {
    pub map: Map,
    pub time: Time,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Map {
    pub area_metres: u32,
    pub areas_across: u32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Time {
    pub steps_per_second: u32,
    pub steps_per_day: u32,
    pub days_per_month: u32,
    pub months_per_year: u32,
}

impl World {
    /// # Errors
    /// Says which value is wrong.
    pub fn load() -> Result<Self, String> {
        Self::read(include_str!("../../data/world.json"))
    }

    fn read(text: &str) -> Result<Self, String> {
        let world: Self =
            serde_json::from_str(text).map_err(|error| format!("data/world.json: {error}"))?;
        for (name, value) in [
            ("map.areaMetres", world.map.area_metres),
            ("map.areasAcross", world.map.areas_across),
            ("time.stepsPerSecond", world.time.steps_per_second),
            ("time.stepsPerDay", world.time.steps_per_day),
            ("time.daysPerMonth", world.time.days_per_month),
            ("time.monthsPerYear", world.time.months_per_year),
        ] {
            if value == 0 {
                return Err(format!("data/world.json: {name} must be more than 0"));
            }
        }
        Ok(world)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_real_file_is_valid() {
        World::load().unwrap();
    }

    #[test]
    fn a_wrong_value_is_named() {
        let text = include_str!("../../data/world.json")
            .replace("\"stepsPerDay\": 120", "\"stepsPerDay\": 0");
        assert_eq!(
            World::read(&text).err().unwrap(),
            "data/world.json: time.stepsPerDay must be more than 0"
        );
    }
}
