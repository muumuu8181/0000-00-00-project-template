package validator_test

import (
	"data-validator-go/src/validator"
	"testing"
)

type User struct {
	Name    string            `validate:"required,min=3,max=10"`
	Age     int               `validate:"required,min=18,max=100"`
	Email   string            `validate:"required,email"`
	Address *Address          `validate:"required"`
	Tags    []string          `validate:"min=1"`
	Config  map[string]string `validate:"min=1"`
}

type Address struct {
	Street string `validate:"required"`
	City   string `validate:"required"`
}

func TestStructValidation_Success(t *testing.T) {
	v := validator.New()
	user := &User{
		Name:  "John",
		Age:   30,
		Email: "john@example.com",
		Address: &Address{
			Street: "123 Main St",
			City:   "New York",
		},
		Tags:   []string{"tag1"},
		Config: map[string]string{"key": "val"},
	}

	err := v.Validate(user)
	if err != nil {
		t.Errorf("Expected no error, got %v", err)
	}
}

func TestStructValidation_Failure(t *testing.T) {
	v := validator.New()
	user := &User{
		Name:  "Jo",      // Too short
		Age:   16,        // Too young
		Email: "invalid", // Invalid email
		Address: &Address{
			Street: "", // Required, empty
			// City missing -> empty
		},
		Tags:   []string{}, // Min 1, empty
		Config: nil,        // Min 1, nil
	}

	err := v.Validate(user)
	if err == nil {
		t.Fatal("Expected error, got nil")
	}

	errs, ok := err.(validator.ValidationErrors)
	if !ok {
		t.Fatalf("Expected validator.ValidationErrors, got %T", err)
	}

	expectedErrors := map[string]string{
		"Name":           "min",
		"Age":            "min",
		"Email":          "email",
		"Address.Street": "required",
		"Address.City":   "required",
		"Tags":           "min",
		"Config":         "min",
	}

	for _, e := range errs {
		tag, found := expectedErrors[e.Field]
		if !found {
			// t.Errorf("Unexpected error for field %s: %s", e.Field, e.Message)
			continue
		}
		if e.Tag != tag {
			t.Errorf("Expected tag %s for field %s, got %s", tag, e.Field, e.Tag)
		}
		delete(expectedErrors, e.Field)
	}

	if len(expectedErrors) > 0 {
		for field, tag := range expectedErrors {
			t.Errorf("Expected error for field %s with tag %s, but not found", field, tag)
		}
	}
}

func TestCustomValidator(t *testing.T) {
	v := validator.New()
	v.RegisterValidation("is_even", func(fl validator.FieldLevel) bool {
		return fl.Field().Int()%2 == 0
	})

	type Number struct {
		Val int `validate:"is_even"`
	}

	n := Number{Val: 3}
	err := v.Validate(n)
	if err == nil {
		t.Error("Expected error for odd number with is_even validator")
	}

	n2 := Number{Val: 4}
	err = v.Validate(n2)
	if err != nil {
		t.Errorf("Expected no error for even number, got %v", err)
	}
}

func TestRegexValidator(t *testing.T) {
	v := validator.New()
	type Product struct {
		Code string `validate:"regex=^[A-Z]{3}-\\d{3}$"`
	}

	p := Product{Code: "ABC-123"}
	if err := v.Validate(p); err != nil {
		t.Errorf("Expected valid code, got %v", err)
	}

	p2 := Product{Code: "abc-123"}
	if err := v.Validate(p2); err == nil {
		t.Error("Expected invalid code, got nil")
	}
}

func TestSliceOfStructs(t *testing.T) {
	v := validator.New()
	type Item struct {
		ID string `validate:"required"`
	}
	type Cart struct {
		Items []Item `validate:"min=1"`
	}

	c := Cart{
		Items: []Item{
			{ID: "1"},
			{ID: ""}, // Invalid
		},
	}

	err := v.Validate(c)
	if err == nil {
		t.Fatal("Expected error, got nil")
	}

	errs := err.(validator.ValidationErrors)
	found := false
	for _, e := range errs {
		if e.Field == "Items[1].ID" && e.Tag == "required" {
			found = true
			break
		}
	}
	if !found {
		t.Error("Expected error for Items[1].ID")
	}
}

func TestMapOfStructs(t *testing.T) {
	v := validator.New()
	type Config struct {
		Host string `validate:"required"`
	}
	type App struct {
		Services map[string]Config
	}

	app := App{
		Services: map[string]Config{
			"db":  {Host: "localhost"},
			"api": {Host: ""}, // Invalid
		},
	}

	err := v.Validate(app)
	if err == nil {
		t.Fatal("Expected error, got nil")
	}

	errs := err.(validator.ValidationErrors)
	found := false
	for _, e := range errs {
		if e.Field == "Services[api].Host" && e.Tag == "required" {
			found = true
			break
		}
	}
	if !found {
		t.Error("Expected error for Services[api].Host")
	}
}
