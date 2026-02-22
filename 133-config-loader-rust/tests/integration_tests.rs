use config_loader::ConfigLoader;
use serde::Deserialize;
use std::env;

#[derive(Debug, Deserialize, PartialEq, Default)]
struct TestConfig {
    server: ServerConfig,
    database: Option<DatabaseConfig>,
}

#[derive(Debug, Deserialize, PartialEq, Default)]
struct ServerConfig {
    host: String,
    port: u16,
    debug: Option<bool>,
}

#[derive(Debug, Deserialize, PartialEq, Default)]
struct DatabaseConfig {
    url: String,
    pool_size: Option<u32>,
}

#[test]
fn test_load_toml() {
    let mut loader = ConfigLoader::new();
    loader.add_file("tests/fixtures/config.toml").unwrap();
    let config: TestConfig = loader.build().unwrap();

    assert_eq!(config.server.host, "toml-host");
    assert_eq!(config.server.port, 8080);
    assert_eq!(config.server.debug, Some(false));
    assert_eq!(config.database.unwrap().url, "toml-db");
}

#[test]
fn test_load_yaml() {
    let mut loader = ConfigLoader::new();
    loader.add_file("tests/fixtures/config.yaml").unwrap();
    let config: TestConfig = loader.build().unwrap();

    assert_eq!(config.server.host, "yaml-host");
    assert_eq!(config.server.port, 9090);
    assert_eq!(config.server.debug, Some(true));
    assert_eq!(config.database.as_ref().unwrap().url, "yaml-db");
    assert_eq!(config.database.unwrap().pool_size, Some(10));
}

#[test]
fn test_load_json() {
    let mut loader = ConfigLoader::new();
    loader.add_file("tests/fixtures/config.json").unwrap();

    // JSON file is partial, missing 'database'
    // Deserializing to TestConfig might fail if database is not Option. It is Option.
    // ServerConfig is missing 'debug'. Option<bool> handles it.

    let config: TestConfig = loader.build().unwrap();

    assert_eq!(config.server.host, "json-host");
    assert_eq!(config.server.port, 7070);
    assert_eq!(config.server.debug, None);
    assert_eq!(config.database, None);
}

#[test]
fn test_merge_toml_and_yaml() {
    let mut loader = ConfigLoader::new();
    // Load TOML first (host=toml-host, port=8080)
    loader.add_file("tests/fixtures/config.toml").unwrap();
    // Load YAML second (host=yaml-host, port=9090). Overrides.
    loader.add_file("tests/fixtures/config.yaml").unwrap();

    let config: TestConfig = loader.build().unwrap();

    assert_eq!(config.server.host, "yaml-host"); // Overridden
    assert_eq!(config.server.port, 9090); // Overridden
    assert_eq!(config.database.unwrap().pool_size, Some(10)); // Merged
}

#[test]
fn test_env_override() {
    // Set env vars
    env::set_var("TEST_APP_SERVER__HOST", "env-host");
    env::set_var("TEST_APP_SERVER__PORT", "6060");
    env::set_var("TEST_APP_DATABASE__POOL_SIZE", "50");

    let mut loader = ConfigLoader::new();
    loader.add_file("tests/fixtures/config.toml").unwrap();
    loader.add_env("TEST_APP_");

    let config: TestConfig = loader.build().unwrap();

    assert_eq!(config.server.host, "env-host"); // Env overrides file
    assert_eq!(config.server.port, 6060);
    assert_eq!(config.database.unwrap().pool_size, Some(50)); // Added via env

    // Cleanup
    env::remove_var("TEST_APP_SERVER__HOST");
    env::remove_var("TEST_APP_SERVER__PORT");
    env::remove_var("TEST_APP_DATABASE__POOL_SIZE");
}

#[test]
fn test_error_missing_file() {
    let mut loader = ConfigLoader::new();
    let result = loader.add_file("non_existent.toml");
    assert!(result.is_err());
}
