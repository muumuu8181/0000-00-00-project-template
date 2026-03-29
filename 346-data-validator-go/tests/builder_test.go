package validator_test

import (
	"data-validator-go/src/validator"
	"testing"
)

func TestBuilder_Success(t *testing.T) {
	b := validator.NewBuilder()
	name := "John"
	age := 30
	email := "john@example.com"

	err := b.
		Field("Name", name).Required().Min(3).Max(10).
		Field("Age", age).Required().Min(18).Max(100).
		Field("Email", email).Required().Email().
		Validate()

	if err != nil {
		t.Errorf("Expected no error, got %v", err)
	}
}

func TestBuilder_Failure(t *testing.T) {
	b := validator.NewBuilder()
	name := "Jo"
	age := 16
	email := "invalid"

	err := b.
		Field("Name", name).Required().Min(3).
		Field("Age", age).Required().Min(18).
		Field("Email", email).Required().Email().
		Validate()

	if err == nil {
		t.Fatal("Expected error, got nil")
	}

	errs, ok := err.(validator.ValidationErrors)
	if !ok {
		t.Fatalf("Expected validator.ValidationErrors, got %T", err)
	}

	expectedErrors := map[string]string{
		"Name":  "min",
		"Age":   "min",
		"Email": "email",
	}

	for _, e := range errs {
		tag, found := expectedErrors[e.Field]
		if !found {
			t.Errorf("Unexpected error for field %s: %s", e.Field, e.Message)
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

func TestBuilder_Custom(t *testing.T) {
	b := validator.NewBuilder()
	b.RegisterValidation("is_even", func(fl validator.FieldLevel) bool {
		return fl.Field().Int()%2 == 0
	})

	val := 3
	err := b.Field("Val", val).Custom("is_even", "").Validate()
	if err == nil {
		t.Error("Expected error for odd number with is_even validator")
	}

	val2 := 4
	// Use a new builder or ensure the previous field doesn't cause failure
	b2 := validator.NewBuilder()
	b2.RegisterValidation("is_even", func(fl validator.FieldLevel) bool {
		return fl.Field().Int()%2 == 0
	})
	err = b2.Field("Val2", val2).Custom("is_even", "").Validate()
	if err != nil {
		t.Errorf("Expected no error for even number, got %v", err)
	}
}
