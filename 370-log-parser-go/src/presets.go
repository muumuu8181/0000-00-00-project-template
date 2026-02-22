package logparser

const (
	// ApacheCommonRegex is the regex for Apache Common Log Format.
	ApacheCommonRegex = `^(?P<remote_addr>\S+) \S+ (?P<remote_user>\S+) \[(?P<time_local>[^\]]+)\] "(?P<request>[^"]*)" (?P<status>\d+) (?P<body_bytes_sent>\S+)`

	// ApacheCombinedRegex is the regex for Apache Combined Log Format.
	ApacheCombinedRegex = `^(?P<remote_addr>\S+) \S+ (?P<remote_user>\S+) \[(?P<time_local>[^\]]+)\] "(?P<request>[^"]*)" (?P<status>\d+) (?P<body_bytes_sent>\S+) "(?P<http_referer>[^"]*)" "(?P<http_user_agent>[^"]*)?"`

	// NginxDefaultRegex is often the same as Apache Combined.
	NginxDefaultRegex = ApacheCombinedRegex

	// CommonTimeFormat is the standard time format used in Apache/Nginx logs.
	CommonTimeFormat = "02/Jan/2006:15:04:05 -0700"
)

// NewApacheCommonParser returns a parser for Apache Common Log Format.
func NewApacheCommonParser() (*RegexParser, error) {
	return NewRegexParser(ApacheCommonRegex, CommonTimeFormat, "time_local")
}

// NewApacheCombinedParser returns a parser for Apache Combined Log Format.
func NewApacheCombinedParser() (*RegexParser, error) {
	return NewRegexParser(ApacheCombinedRegex, CommonTimeFormat, "time_local")
}

// NewNginxParser returns a parser for standard Nginx logs.
func NewNginxParser() (*RegexParser, error) {
	return NewRegexParser(NginxDefaultRegex, CommonTimeFormat, "time_local")
}
