use clap::Parser;
use serde_json::Value;
use std::fs;
use std::io::{self, Read};
use template_engine::TemplateEngine;

#[derive(Parser, Debug)]
#[command(author, version, about, long_about = None)]
struct Args {
    /// Template file path
    #[arg(required_unless_present = "stdin")]
    template_file: Option<String>,

    /// Read template from stdin
    #[arg(long, default_value_t = false)]
    stdin: bool,

    /// Data file path (JSON)
    #[arg(short = 'f', long)]
    data_file: Option<String>,

    /// Data JSON string
    #[arg(short = 'd', long)]
    data: Option<String>,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let args = Args::parse();

    let template_content = if args.stdin {
        let mut buffer = String::new();
        io::stdin().read_to_string(&mut buffer)?;
        buffer
    } else {
        match args.template_file {
            Some(path) => fs::read_to_string(&path)
                .map_err(|e| format!("Failed to read template file {}: {}", path, e))?,
            None => return Err("No template file provided".into()),
        }
    };

    let data_content = if let Some(path) = args.data_file {
        fs::read_to_string(&path)
            .map_err(|e| format!("Failed to read data file {}: {}", path, e))?
    } else if let Some(json) = args.data {
        json
    } else {
        "{}".to_string()
    };

    let data: Value = serde_json::from_str(&data_content)
        .map_err(|e| format!("Failed to parse JSON data: {}", e))?;

    let engine = TemplateEngine::new();
    let output = engine.render(&template_content, &data)?;

    print!("{}", output);

    Ok(())
}
