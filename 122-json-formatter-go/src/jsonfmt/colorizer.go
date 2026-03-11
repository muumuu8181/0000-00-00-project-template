package jsonfmt

import (
	"bytes"
	"fmt"

	"github.com/fatih/color"
)

// Colorize returns a syntax-highlighted version of the input JSON.
// It performs a simple lexical scan to identify keys, strings, numbers, booleans, and null.
func Colorize(input []byte) ([]byte, error) {
	if len(input) == 0 {
		return nil, fmt.Errorf("input is empty")
	}

	var output bytes.Buffer

    // Define colors
    keyColor := color.New(color.FgBlue).SprintFunc()
    stringColor := color.New(color.FgGreen).SprintFunc()
    numberColor := color.New(color.FgYellow).SprintFunc()
    boolColor := color.New(color.FgMagenta).SprintFunc()
    nullColor := color.New(color.FgRed).SprintFunc()

	i := 0
	n := len(input)

	for i < n {
		c := input[i]

		// String detection
		if c == '"' {
			start := i
			i++
			for i < n {
				if input[i] == '"' {
					// Check for escaped quote
					bsCount := 0
					for k := i - 1; k >= start+1; k-- {
						if input[k] == '\\' {
							bsCount++
						} else {
							break
						}
					}
					if bsCount%2 == 0 {
						break
					}
				}
				i++
			}
			if i < n {
				i++ // include closing quote
			}

			strContent := string(input[start:i])

			// Look ahead to see if it's a key
			isKey := false
			j := i
			for j < n {
				if input[j] == ' ' || input[j] == '\t' || input[j] == '\n' || input[j] == '\r' {
					j++
					continue
				}
				if input[j] == ':' {
					isKey = true
				}
				break
			}

			if isKey {
				output.WriteString(keyColor(strContent))
			} else {
				output.WriteString(stringColor(strContent))
			}
			continue
		}

		// Number detection
		if (c >= '0' && c <= '9') || c == '-' {
			start := i
			i++
			for i < n {
				ch := input[i]
				if (ch >= '0' && ch <= '9') || ch == '.' || ch == 'e' || ch == 'E' || ch == '-' || ch == '+' {
					i++
				} else {
					break
				}
			}
			output.WriteString(numberColor(string(input[start:i])))
			continue
		}

		// Boolean and Null detection
		if c == 't' || c == 'f' || c == 'n' {
			start := i
			i++
			for i < n && (input[i] >= 'a' && input[i] <= 'z') {
				i++
			}
			word := string(input[start:i])
			if word == "true" || word == "false" {
				output.WriteString(boolColor(word))
			} else if word == "null" {
				output.WriteString(nullColor(word))
			} else {
				output.WriteString(word)
			}
			continue
		}

		// Other characters (braces, brackets, comma, whitespace)
		output.WriteByte(c)
		i++
	}

	return output.Bytes(), nil
}
