use crate::eta::{calculate_eta, format_duration};
use crate::state::ProgressState;
use crate::style::ProgressStyle;

/// Formats the progress bar string based on the state and style.
pub fn format_bar(state: &ProgressState, style: &ProgressStyle) -> String {
    let mut s = style.template.clone();

    // Replace {msg}
    s = s.replace("{msg}", &state.message);

    // Replace {pos}, {len}
    s = s.replace("{pos}", &state.pos.to_string());
    s = s.replace("{len}", &state.len.to_string());

    // Replace {eta}
    let eta = calculate_eta(state.start_time, state.pos, state.len);
    s = s.replace("{eta}", &format_duration(eta));

    // Replace {bar}
    let width = style.bar_width;
    let fraction = state.fraction();
    let complete_len = (fraction * width as f64) as usize;
    let incomplete_len = width.saturating_sub(complete_len);

    let bar_str = format!(
        "{}{}",
        style.complete_char.to_string().repeat(complete_len),
        style.incomplete_char.to_string().repeat(incomplete_len)
    );
    s = s.replace("{bar}", &bar_str);

    // Replace {start_char}, {end_char}
    s = s.replace("{start_char}", &style.start_char.to_string());
    s = s.replace("{end_char}", &style.end_char.to_string());

    // Replace {spinner}
    if let Some(spinner) = &style.spinner {
        let elapsed = state.start_time.elapsed();
        let frame_idx =
            (elapsed.as_millis() / spinner.interval.as_millis()) as usize % spinner.frames.len();
        s = s.replace("{spinner}", spinner.frames[frame_idx]);
    } else {
        s = s.replace("{spinner}", "");
    }

    s
}
