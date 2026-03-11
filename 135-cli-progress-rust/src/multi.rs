use crate::bar::ProgressBar;
use crossterm::{cursor, execute, terminal};
use std::io::{stdout, Write};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

/// Manages multiple progress bars.
pub struct MultiBar {
    bars: Arc<Mutex<Vec<ProgressBar>>>,
}

impl Default for MultiBar {
    fn default() -> Self {
        Self::new()
    }
}

impl MultiBar {
    /// Creates a new `MultiBar`.
    pub fn new() -> Self {
        Self {
            bars: Arc::new(Mutex::new(Vec::new())),
        }
    }

    /// Adds a new progress bar with the given length.
    pub fn add(&self, len: u64) -> ProgressBar {
        let bar = ProgressBar::new_multibar(len);
        let mut bars = self.bars.lock().unwrap();
        bars.push(bar.clone());
        bar
    }

    /// Blocks the current thread and updates the display until all bars are finished.
    pub fn join(&self) -> std::io::Result<()> {
        let mut stdout = stdout();
        let mut last_lines = 0;

        // Hide cursor to prevent flickering
        execute!(stdout, cursor::Hide)?;

        loop {
            // Lock bars to read state
            let bars = self.bars.lock().unwrap();
            let num_bars = bars.len();

            // Collect output for this frame
            let mut output_lines = Vec::new();
            let mut all_done = true;

            for bar in bars.iter() {
                output_lines.push(bar.format());
                if !bar.is_finished() {
                    all_done = false;
                }
            }
            drop(bars); // Release lock

            // Move cursor up to the start of the previous output block
            if last_lines > 0 {
                execute!(stdout, cursor::MoveUp(last_lines as u16))?;
            }

            // Print current lines
            for line in &output_lines {
                execute!(
                    stdout,
                    terminal::Clear(terminal::ClearType::CurrentLine),
                    cursor::MoveToColumn(0)
                )?;
                writeln!(stdout, "{}", line)?;
            }

            // If the number of lines decreased, clear the remaining lines below
            if output_lines.len() < last_lines {
                for _ in 0..(last_lines - output_lines.len()) {
                    execute!(stdout, terminal::Clear(terminal::ClearType::CurrentLine))?;
                    writeln!(stdout)?;
                }
                // Move cursor back up to the end of valid output
                let diff = last_lines - output_lines.len();
                execute!(stdout, cursor::MoveUp(diff as u16))?;
            }

            stdout.flush()?;
            last_lines = output_lines.len();

            if all_done && num_bars > 0 {
                break;
            }

            // If no bars added yet, break to avoid infinite loop if intended
            if num_bars == 0 {
                break;
            }

            thread::sleep(Duration::from_millis(50));
        }

        // Show cursor again
        execute!(stdout, cursor::Show)?;
        Ok(())
    }
}
