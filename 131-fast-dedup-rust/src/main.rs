use clap::Parser;
use fast_dedup::find_duplicates;
use std::path::PathBuf;
use std::process;

#[derive(Parser, Debug)]
#[command(author, version, about, long_about = None)]
struct Args {
    /// Directory to search for duplicates
    #[arg(default_value = ".")]
    dir: PathBuf,
}

fn main() {
    let args = Args::parse();

    match find_duplicates(&args.dir) {
        Ok(groups) => {
            if groups.is_empty() {
                println!("No duplicates found.");
                return;
            }

            let mut total_wasted_space = 0;
            let mut total_groups = 0;

            for group in groups {
                total_groups += 1;
                // Wasted space = size * (count - 1)
                let wasted = group.size * (group.files.len() as u64 - 1);
                total_wasted_space += wasted;

                println!(
                    "Duplicate Group (Hash: {:016x}, Size: {} bytes):",
                    group.hash, group.size
                );
                for file in group.files {
                    println!("  {}", file.display());
                }
                println!();
            }

            println!("Summary:");
            println!("  Found {} groups of duplicates.", total_groups);
            println!("  Total wasted space: {} bytes.", total_wasted_space);
        }
        Err(e) => {
            eprintln!("Error: {}", e);
            process::exit(1);
        }
    }
}
