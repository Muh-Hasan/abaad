//! Reads and checks the files in `data/`.

use serde::Deserialize;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct WorldFile {
    map: Map,
    time: Time,
}

/// Every data file, checked.
pub struct World {
    pub map: Map,
    pub time: Time,
    pub highway: HighwaySizes,
    pub vehicles: Vec<Vehicle>,
}

/// In metres.
#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HighwaySizes {
    pub median_half: f64,
    pub inner_shoulder: f64,
    pub lane_width: f64,
    pub outer_shoulder: f64,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Vehicle {
    pub name: String,
    pub length_mm: i32,
    /// Usual speed, in millimetres a second.
    pub speed: i32,
    /// Gain in speed each second.
    pub pick_up: i32,
    /// How often it appears in each lane, compared with the others.
    pub slow_lane: i32,
    pub fast_lane: i32,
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
        let WorldFile { map, time } = WorldFile::read(include_str!("../../data/world.json"))?;
        let highway = parse("highway", include_str!("../../data/highway.json"))?;
        let vehicles: Vec<Vehicle> = parse("vehicles", include_str!("../../data/vehicles.json"))?;
        for vehicle in &vehicles {
            let numbers = [vehicle.length_mm, vehicle.speed, vehicle.pick_up];
            if numbers.iter().any(|number| *number <= 0) {
                return Err(format!(
                    "data/vehicles.json: {} needs a length, speed and pickUp above 0",
                    vehicle.name
                ));
            }
        }
        if [|v: &Vehicle| v.slow_lane, |v: &Vehicle| v.fast_lane]
            .iter()
            .any(|share| vehicles.iter().map(share).sum::<i32>() <= 0)
        {
            return Err("data/vehicles.json: each lane needs at least one vehicle".into());
        }
        Ok(Self {
            map,
            time,
            highway,
            vehicles,
        })
    }
}

fn parse<T: serde::de::DeserializeOwned>(name: &str, text: &str) -> Result<T, String> {
    serde_json::from_str(text).map_err(|error| format!("data/{name}.json: {error}"))
}

impl WorldFile {
    fn read(text: &str) -> Result<Self, String> {
        let world: Self = parse("world", text)?;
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
            WorldFile::read(&text).err().unwrap(),
            "data/world.json: time.stepsPerDay must be more than 0"
        );
    }
}
