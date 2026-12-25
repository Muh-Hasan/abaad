//! The thin layer between the city and the browser. No rules here.

use city::{City, Command};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct Bridge {
    city: City,
}

#[wasm_bindgen]
impl Bridge {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Result<Bridge, JsError> {
        let city = City::new().map_err(|error| JsError::new(&error))?;
        Ok(Self { city })
    }

    /// Takes a `Command` as JSON.
    pub fn command(&mut self, json: &str) -> Result<(), JsError> {
        let command: Command = serde_json::from_str(json)?;
        self.city.command(&command);
        Ok(())
    }

    pub fn step(&mut self) {
        self.city.step();
    }

    /// Metres from one side of the scenery to the other.
    #[wasm_bindgen(js_name = farAcross)]
    pub fn far_across(&self) -> i32 {
        city::land::FAR_HALF * 2
    }

    /// Heights of the map in centimetres, in rows from north to south.
    pub fn heights(&self) -> Vec<i16> {
        self.city.land().near.heights.clone()
    }

    /// The same for the scenery around the map.
    #[wasm_bindgen(js_name = farHeights)]
    pub fn far_heights(&self) -> Vec<i16> {
        self.city.land().far.heights.clone()
    }

    /// Four numbers for each point: x, y, z, and 1 on a bridge.
    pub fn highway(&self) -> Vec<f32> {
        let points = &self.city.land().highway.points;
        points
            .iter()
            .flat_map(|p| [p.x, p.y, p.z, f64::from(u8::from(p.bridge))])
            .map(|value| value as f32)
            .collect()
    }

    /// Five numbers for each tree: x, y, z, kind and size.
    pub fn trees(&self) -> Vec<f32> {
        let trees = &self.city.land().trees;
        trees
            .iter()
            .flat_map(|t| [t.x, t.y, t.z, f64::from(t.kind as u8), t.size])
            .map(|value| value as f32)
            .collect()
    }

    /// Nine numbers for each vehicle: id, kind, tint, position and facing.
    pub fn vehicles(&self) -> Vec<f32> {
        self.city.vehicle_poses()
    }

    #[wasm_bindgen(js_name = stepsDone)]
    pub fn steps_done(&self) -> u32 {
        self.city.steps_done()
    }

    /// Gives a list of `Change` as JSON, or nothing if nothing changed.
    #[wasm_bindgen(js_name = takeChanges)]
    pub fn take_changes(&mut self) -> Result<Option<String>, JsError> {
        let changes = self.city.take_changes();
        if changes.is_empty() {
            return Ok(None);
        }
        Ok(Some(serde_json::to_string(&changes)?))
    }

    pub fn mark(&self) -> Result<String, JsError> {
        self.city.mark().map_err(|error| JsError::new(&error))
    }
}
