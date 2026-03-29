use anyhow::{Context, Result};
use clap::{Parser, Subcommand, ValueEnum};
use csv_transformer::join::{JoinType, Joiner};
use csv_transformer::processor::{Filter, Pipeline, Rename, Select};
use std::collections::HashMap;
use std::io::{self};

#[derive(Parser)]
#[command(name = "csv-transformer")]
#[command(version = "0.1.0")]
#[command(about = "High-performance CSV transformation pipeline", long_about = None)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Apply transformations to a CSV file
    Transform {
        /// Input CSV file
        input: String,

        /// Output CSV file (default: stdout)
        #[arg(short, long)]
        output: Option<String>,

        /// Filter rows (e.g., "status=active")
        #[arg(long)]
        filter: Option<String>,

        /// Select columns (e.g., "id,name")
        #[arg(long)]
        select: Option<String>,

        /// Rename columns (e.g., "id=user_id")
        #[arg(long)]
        rename: Option<String>,
    },
    /// Join two CSV files
    Join {
        /// Left CSV file
        left: String,

        /// Right CSV file
        right: String,

        /// Output CSV file (default: stdout)
        #[arg(short, long)]
        output: Option<String>,

        /// Join column
        #[arg(long)]
        on: String,

        /// Join type
        #[arg(long, default_value = "inner")]
        #[clap(value_enum)]
        r#type: JoinTypeArg,
    },
}

#[derive(Clone, ValueEnum)]
enum JoinTypeArg {
    Inner,
    Left,
}

impl From<JoinTypeArg> for JoinType {
    fn from(val: JoinTypeArg) -> Self {
        match val {
            JoinTypeArg::Inner => JoinType::Inner,
            JoinTypeArg::Left => JoinType::Left,
        }
    }
}

fn main() -> Result<()> {
    let cli = Cli::parse();

    match cli.command {
        Commands::Transform {
            input,
            output,
            filter,
            select,
            rename,
        } => {
            // Parse Filter
            let filter_obj = if let Some(s) = filter {
                let parts: Vec<&str> = s.splitn(2, '=').collect();
                if parts.len() != 2 {
                    anyhow::bail!("Invalid filter format. Expected 'col=val'");
                }
                Some(Filter::new(parts[0].to_string(), parts[1].to_string()))
            } else {
                None
            };

            // Parse Select
            let select_obj = if let Some(s) = select {
                let cols: Vec<String> = s.split(',').map(|s| s.trim().to_string()).collect();
                Some(Select::new(cols))
            } else {
                None
            };

            // Parse Rename
            let rename_obj = if let Some(s) = rename {
                let mut map = HashMap::new();
                for part in s.split(',') {
                    let kv: Vec<&str> = part.splitn(2, '=').collect();
                    if kv.len() != 2 {
                        anyhow::bail!("Invalid rename format. Expected 'old=new'");
                    }
                    map.insert(kv[0].trim().to_string(), kv[1].trim().to_string());
                }
                Some(Rename::new(map))
            } else {
                None
            };

            let mut pipeline = Pipeline::new(filter_obj, select_obj, rename_obj);

            let mut rdr = csv::ReaderBuilder::new()
                .from_path(&input)
                .context("Failed to open input file")?;

            let wtr: Box<dyn io::Write> = match output {
                Some(path) => {
                    Box::new(std::fs::File::create(path).context("Failed to create output file")?)
                }
                None => Box::new(io::stdout()),
            };
            // Wrap in csv::Writer
            let mut csv_wtr = csv::WriterBuilder::new().from_writer(wtr);

            pipeline
                .process(&mut rdr, &mut csv_wtr)
                .context("Transformation failed")?;
        }
        Commands::Join {
            left,
            right,
            output,
            on,
            r#type,
        } => {
            let joiner = Joiner::new(left, right, on, r#type.into());

            let wtr: Box<dyn io::Write> = match output {
                Some(path) => {
                    Box::new(std::fs::File::create(path).context("Failed to create output file")?)
                }
                None => Box::new(io::stdout()),
            };
            let mut csv_wtr = csv::WriterBuilder::new().from_writer(wtr);

            joiner.execute(&mut csv_wtr).context("Join failed")?;
        }
    }

    Ok(())
}
