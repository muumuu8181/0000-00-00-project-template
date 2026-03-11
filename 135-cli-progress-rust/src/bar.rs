use crate::draw::format_bar;
use crate::state::ProgressState;
use crate::style::ProgressStyle;
use crossterm::{cursor, execute, terminal};
use std::io::{stdout, Write};
use std::sync::{Arc, Mutex};

#[derive(Clone)]
pub struct ProgressBar {
    state: Arc<Mutex<ProgressState>>,
    style: Arc<Mutex<ProgressStyle>>,
    is_multibar: bool,
}

impl ProgressBar {
    /// Creates a new ProgressBar with the given length.
    pub fn new(len: u64) -> Self {
        Self {
            state: Arc::new(Mutex::new(ProgressState::new(len))),
            style: Arc::new(Mutex::new(ProgressStyle::default())),
            is_multibar: false,
        }
    }

    /// Creates a new ProgressBar controlled by a MultiBar.
    pub(crate) fn new_multibar(len: u64) -> Self {
        Self {
            state: Arc::new(Mutex::new(ProgressState::new(len))),
            style: Arc::new(Mutex::new(ProgressStyle::default())),
            is_multibar: true,
        }
    }

    /// Increments the progress by the given delta.
    pub fn inc(&self, delta: u64) {
        {
            let mut state = self.state.lock().unwrap();
            state.pos += delta;
            if state.pos > state.len {
                state.pos = state.len;
            }
        }
        if !self.is_multibar {
            self.draw();
        }
    }

    /// Sets the current position.
    pub fn set_position(&self, pos: u64) {
        {
            let mut state = self.state.lock().unwrap();
            state.pos = pos;
            if state.pos > state.len {
                state.pos = state.len;
            }
        }
        if !self.is_multibar {
            self.draw();
        }
    }

    /// Finishes the progress bar.
    pub fn finish(&self) {
        {
            let mut state = self.state.lock().unwrap();
            state.pos = state.len;
            state.message = "Done!".to_string();
        }
        if !self.is_multibar {
            self.draw();
            println!();
        }
    }

    /// Finishes the progress bar with a custom message.
    pub fn finish_with_message(&self, msg: &str) {
        {
            let mut state = self.state.lock().unwrap();
            state.pos = state.len;
            state.message = msg.to_string();
        }
        if !self.is_multibar {
            self.draw();
            println!();
        }
    }

    /// Sets a custom message.
    pub fn set_message(&self, msg: &str) {
        {
            let mut state = self.state.lock().unwrap();
            state.message = msg.to_string();
        }
        if !self.is_multibar {
            self.draw();
        }
    }

    /// Sets the style of the progress bar.
    pub fn set_style(&self, style: ProgressStyle) {
        let mut guard = self.style.lock().unwrap();
        *guard = style;
    }

    /// Returns the formatted string for the current state.
    pub fn format(&self) -> String {
        let state = self.state.lock().unwrap();
        let style = self.style.lock().unwrap();
        format_bar(&state, &style)
    }

    /// Checks if the progress bar is finished.
    pub fn is_finished(&self) -> bool {
        let state = self.state.lock().unwrap();
        state.pos >= state.len
    }

    /// Returns the current position.
    pub fn position(&self) -> u64 {
        self.state.lock().unwrap().pos
    }

    /// Returns the total length.
    pub fn length(&self) -> u64 {
        self.state.lock().unwrap().len
    }

    /// Returns the current message.
    pub fn message(&self) -> String {
        self.state.lock().unwrap().message.clone()
    }

    fn draw(&self) {
        let s = self.format();
        let mut stdout = stdout();
        let _ = execute!(
            stdout,
            terminal::Clear(terminal::ClearType::CurrentLine),
            cursor::MoveToColumn(0)
        );
        let _ = write!(stdout, "{}", s);
        let _ = stdout.flush();
    }
}
