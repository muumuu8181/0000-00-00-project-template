# Data Validator Go

A robust, flexible struct validation library for Go, supporting struct tags and a fluent builder API.

## Features

- **Struct Validation via Tags**: Supports common validation rules like `required`, `min`, `max`, `len`, `regex`, `email`.
- **Builder API**: Construct validations programmatically without modifying your structs.
- **Deep Validation**: Recursively validates nested structs, slices, and maps.
- **Error Collection**: Collects all validation errors with detailed field paths (e.g., `User.Address.Street`).
- **Custom Validators**: Easily register custom validation logic.
- **Zero Dependencies**: Pure Go implementation using standard library `reflect`, `regexp`, `strings`.

## Installation

```bash
go get github.com/yourusername/data-validator-go
```

## Usage

### 1. Struct Tag Validation

Define your struct with `validate` tags:

```go
package main

import (
	"fmt"
	"data-validator-go/src/validator"
)

type User struct {
	Name  string `validate:"required,min=3,max=50"`
	Age   int    `validate:"required,min=18,max=100"`
	Email string `validate:"required,email"`
}

func main() {
	v := validator.New()

	user := User{
		Name:  "Jo",
		Age:   16,
		Email: "invalid-email",
	}

	err := v.Validate(user)
	if err != nil {
		// Traverse errors
		for _, e := range err.(validator.ValidationErrors) {
			fmt.Printf("Field: %s, Error: %s\n", e.Field, e.Message)
		}
	}
}
```

### 2. Builder API

Validate data without struct tags:

```go
package main

import (
	"fmt"
	"data-validator-go/src/validator"
)

func main() {
	name := "Jo"
	age := 16

	b := validator.NewBuilder()
	err := b.
		Field("Name", name).Required().Min(3).
		Field("Age", age).Min(18).
		Validate()

	if err != nil {
		fmt.Println(err)
	}
}
```

### 3. Custom Validators

Register your own validation logic:

```go
v := validator.New()
v.RegisterCustomValidator("is_even", func(fl validator.FieldLevel) bool {
    return fl.Field().Int() % 2 == 0
})

type Number struct {
    Value int `validate:"is_even"`
}
```

## Supported Tags

| Tag | Description | Example |
|---|---|---|
| `required` | Field must be non-zero value | `validate:"required"` |
| `min` | Minimum value (int, float) or length (string, slice) | `validate:"min=5"` |
| `max` | Maximum value (int, float) or length (string, slice) | `validate:"max=10"` |
| `len` | Exact length (string, slice) | `validate:"len=5"` |
| `regex` | Matches regular expression | `validate:"regex=^[a-z]+$"` |
| `email` | Validates email format | `validate:"email"` |

## API Reference

### `New() *Validator`
Creates a new validator instance.

### `Validate(v interface{}) error`
Validates a struct or pointer to struct. Returns `ValidationErrors` if validation fails.

### `NewBuilder() *Builder`
Creates a new builder for manual validation.

### `ValidationErrors`
A slice of `ValidationError`.

### `ValidationError`
Struct containing `Field` (path), `Tag`, `Value`, `Param` (e.g. min value), and `Message`.

## License

MIT
