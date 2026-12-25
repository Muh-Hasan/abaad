//! Plays a recorded game outside the browser and prints the mark of the city it gives.
//! The browser test compares it with the mark from the page.

use std::io::{Error, stdin};

use city::{City, Command};
use serde::Deserialize;

#[derive(Deserialize)]
struct Recording {
    steps: u32,
    /// Each command, with the number of steps already done when it was given.
    commands: Vec<(u32, Command)>,
}

fn main() -> Result<(), Error> {
    let recording: Recording = serde_json::from_reader(stdin())?;
    let mut city = City::new().map_err(Error::other)?;
    let mut commands = recording.commands.iter().peekable();
    loop {
        while let Some((_, command)) = commands.next_if(|(at, _)| *at == city.steps_done()) {
            city.command(command);
        }
        let before = city.steps_done();
        if before == recording.steps {
            break;
        }
        city.step();
        if city.steps_done() == before {
            return Err(Error::other(
                "the recording runs on while the city is paused",
            ));
        }
    }
    println!("{}", city.mark().map_err(Error::other)?);
    Ok(())
}
