use anyhow::Result;
use clap::Parser;
use byte_inspector::{analyzer, file_utils, formatter, HexConfig};
use std::path::PathBuf;
use colored::Colorize;

#[derive(Parser, Debug)]
#[command(author, version, about, long_about = None)]
struct Args {
    /// Input file path
    #[arg(value_name = "FILE")]
    file: PathBuf,

    /// Perform deep analysis (entropy, histogram, file type)
    #[arg(short, long)]
    analyze: bool,

    /// Show hexdump (default behavior unless --analyze is only used, but can be combined)
    #[arg(short = 'x', long)]
    hexdump: bool,

    /// Hide ASCII representation in hexdump
    #[arg(long)]
    no_ascii: bool,

    /// Hide offset in hexdump
    #[arg(long)]
    no_offset: bool,

    /// Disable colored output
    #[arg(long)]
    no_color: bool,
}

fn main() -> Result<()> {
    let args = Args::parse();

    // Check if file exists
    if !args.file.exists() {
        eprintln!("{} File not found: {}", "Error:".red().bold(), args.file.display());
        std::process::exit(1);
    }

    // Open file
    let file_wrapper = file_utils::FileWrapper::open(&args.file)?;
    let contents = file_wrapper.get_contents();

    // Determine what to do. If no specific action is requested, default to hexdump.
    // If analyze is requested, do that. If both, do both.
    let do_hexdump = args.hexdump || !args.analyze;
    let do_analyze = args.analyze;

    let config = HexConfig {
        show_ascii: !args.no_ascii,
        show_offset: !args.no_offset,
        color: !args.no_color,
    };

    let formatter = formatter::Formatter::new(config);

    if do_analyze {
        println!("{}", "--- Analysis Report ---".bold().underline());
        println!("{}: {}", "File".bold(), args.file.display());

        let file_type = file_wrapper.detect_type();
        let result = analyzer::AnalysisResult::analyze(contents);

        formatter.print_analysis(&result, file_type.as_deref());
        println!();
    }

    if do_hexdump {
        if do_analyze {
            println!("{}", "--- Hexdump ---".bold().underline());
        }
        formatter.print_hexdump(contents);
    }

    Ok(())
}
