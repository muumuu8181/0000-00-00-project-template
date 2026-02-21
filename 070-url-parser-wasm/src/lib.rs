use serde::{Deserialize, Serialize};
use url::Url;
use wasm_bindgen::prelude::*;

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct ParsedUrl {
    pub href: String,
    pub origin: String,
    pub protocol: String,
    pub username: String,
    pub password: Option<String>,
    pub host: Option<String>,
    pub hostname: Option<String>,
    pub port: Option<u16>,
    pub pathname: String,
    pub search: String,
    pub search_params: Vec<(String, String)>,
    pub hash: String,
}

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct DetailedError {
    pub input: String,
    pub code: String,
    pub message: String,
}

// Pure Rust function for easier testing
pub fn parse_to_struct(input: &str) -> Result<ParsedUrl, DetailedError> {
    match Url::parse(input) {
        Ok(url) => {
            let parsed = ParsedUrl {
                href: url.to_string(),
                origin: url.origin().ascii_serialization(),
                protocol: format!("{}:", url.scheme()), // URL.protocol includes the colon in JS
                username: url.username().to_string(),
                password: url.password().map(|p| p.to_string()),
                host: url.host_str().map(|h| h.to_string()),
                hostname: url
                    .domain()
                    .map(|d| d.to_string())
                    .or_else(|| url.host_str().map(|h| h.to_string())),
                port: url.port(),
                pathname: url.path().to_string(),
                search: url.query().map(|q| format!("?{}", q)).unwrap_or_default(),
                search_params: url.query_pairs().into_owned().collect(),
                hash: url
                    .fragment()
                    .map(|f| format!("#{}", f))
                    .unwrap_or_default(),
            };
            Ok(parsed)
        }
        Err(e) => {
            let error = DetailedError {
                input: input.to_string(),
                code: format!("{:?}", e), // e.g. "EmptyHost"
                message: e.to_string(),
            };
            Err(error)
        }
    }
}

#[wasm_bindgen]
pub fn parse_url(input: &str) -> Result<JsValue, JsValue> {
    match parse_to_struct(input) {
        Ok(parsed) => Ok(serde_wasm_bindgen::to_value(&parsed)?),
        Err(error) => Err(serde_wasm_bindgen::to_value(&error)?),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valid_url() {
        let input = "https://user:pass@example.com:8080/path?query=1#hash";
        let result = parse_to_struct(input).unwrap();

        assert_eq!(result.href, input);
        assert_eq!(result.protocol, "https:");
        assert_eq!(result.username, "user");
        assert_eq!(result.password, Some("pass".to_string()));
        assert_eq!(result.hostname, Some("example.com".to_string()));
        assert_eq!(result.port, Some(8080));
        assert_eq!(result.pathname, "/path");
        assert_eq!(result.search, "?query=1");
        assert_eq!(result.hash, "#hash");
        assert_eq!(
            result.search_params,
            vec![("query".to_string(), "1".to_string())]
        );
    }

    #[test]
    fn test_ipv6_url() {
        let input = "http://[2001:db8::1]:8080/";
        let result = parse_to_struct(input).unwrap();

        assert_eq!(result.protocol, "http:");
        assert_eq!(result.hostname, Some("[2001:db8::1]".to_string()));
        assert_eq!(result.port, Some(8080));
    }

    #[test]
    fn test_invalid_url() {
        let input = "http://[::1"; // Invalid IPv6
        let err = parse_to_struct(input).unwrap_err();

        assert_eq!(err.input, input);
        // The exact error code depends on `url` crate version but it should be something meaningful
        assert!(!err.code.is_empty());
        assert!(!err.message.is_empty());
    }

    #[test]
    fn test_relative_url_fails() {
        let input = "/foo/bar";
        let err = parse_to_struct(input).unwrap_err();
        assert_eq!(err.code, "RelativeUrlWithoutBase");
    }
}
