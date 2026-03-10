use clap::Parser;
use config_loader::{ConfigLoader, ConfigError};
use serde::Deserialize;
use std::path::PathBuf;

#[derive(Parser, Debug)]
#[command(author, version, about, long_about = None)]
struct Args {
    /// Path to the configuration file
    #[arg(short, long)]
    config: Option<PathBuf>,

    /// Prefix for environment variables
    #[arg(long, default_value = "APP_")]
    env_prefix: String,
}

#[derive(Debug, Deserialize, Default)]
#[allow(dead_code)]
struct DatabaseConfig {
    url: String,
    pool_size: Option<u32>,
}

#[derive(Debug, Deserialize, Default)]
#[allow(dead_code)]
struct ServerConfig {
    host: String,
    port: u16,
    debug: bool,
}

#[derive(Debug, Deserialize, Default)]
#[allow(dead_code)]
struct AppConfig {
    server: ServerConfig,
    database: Option<DatabaseConfig>,
}

fn main() -> Result<(), ConfigError> {
    let args = Args::parse();

    let mut loader = ConfigLoader::new();

    // 1. Add default values (optional, but good practice to show how)
    // We can do this by adding a default JSON source or just relying on Option/Default in struct.
    // Here we rely on struct defaults if fields are missing?
    // Serde does not automatically use Default trait for missing fields unless #[serde(default)] is used.
    // Let's add #[serde(default)] to the struct fields if we want that behavior.
    // For this example, we'll assume the config sources provide the values.

    // 2. Load from file if provided
    if let Some(config_path) = args.config {
        println!("Loading config from: {:?}", config_path);
        loader.add_file(config_path)?;
    }

    // 3. Load from Environment Variables
    println!("Loading environment variables with prefix: '{}'", args.env_prefix);
    loader.add_env(&args.env_prefix);

    // 4. Build
    let config: AppConfig = match loader.build() {
        Ok(c) => c,
        Err(e) => {
            eprintln!("Failed to load configuration: {}", e);
            // Return error or exit
            return Err(e);
        }
    };

    println!("\nLoaded Configuration:");
    println!("{:#?}", config);

    Ok(())
}
