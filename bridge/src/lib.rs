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
