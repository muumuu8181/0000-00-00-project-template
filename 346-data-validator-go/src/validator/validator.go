package validator

import (
	"fmt"
	"reflect"
	"strings"
)

// ValidationError represents a single validation error
type ValidationError struct {
	Field   string
	Tag     string
	Param   string
	Value   interface{}
	Message string
}

func (e ValidationError) Error() string {
	return fmt.Sprintf("Field validation for '%s' failed on the '%s' tag", e.Field, e.Tag)
}

// ValidationErrors is a slice of ValidationError
type ValidationErrors []ValidationError

func (e ValidationErrors) Error() string {
	if len(e) == 0 {
		return ""
	}
	var b strings.Builder
	for _, err := range e {
		b.WriteString(err.Error() + "\n")
	}
	return b.String()
}

// ValidatorFunc is a function that validates a field
type ValidatorFunc func(fl FieldLevel) bool

// FieldLevel contains information about the field being validated
type FieldLevel interface {
	Field() reflect.Value
	Param() string
}

type fieldLevel struct {
	field reflect.Value
	param string
}

func (fl *fieldLevel) Field() reflect.Value {
	return fl.field
}

func (fl *fieldLevel) Param() string {
	return fl.param
}

// Validator is the main struct for validation
type Validator struct {
	validations map[string]ValidatorFunc
}

// New creates a new Validator instance
func New() *Validator {
	v := &Validator{
		validations: make(map[string]ValidatorFunc),
	}
	v.registerDefaultValidators()
	return v
}

// RegisterValidation registers a custom validation function
func (v *Validator) RegisterValidation(tag string, fn ValidatorFunc) {
	v.validations[tag] = fn
}

// Validate validates a struct or a pointer to a struct
func (v *Validator) Validate(s interface{}) error {
	val := reflect.ValueOf(s)
	if val.Kind() == reflect.Ptr {
		val = val.Elem()
	}

	if val.Kind() != reflect.Struct {
		return fmt.Errorf("validator: Validate requires a struct or a pointer to a struct")
	}

	var errors ValidationErrors
	v.validateStruct(val, "", &errors)

	if len(errors) > 0 {
		return errors
	}
	return nil
}

func (v *Validator) validateStruct(val reflect.Value, path string, errors *ValidationErrors) {
	typ := val.Type()
	for i := 0; i < val.NumField(); i++ {
		field := val.Field(i)
		fieldType := typ.Field(i)

		// Skip unexported fields
		if !fieldType.IsExported() {
			continue
		}

		fieldName := fieldType.Name
		fullPath := fieldName
		if path != "" {
			fullPath = path + "." + fieldName
		}

		// Validate the field tags first
		tag := fieldType.Tag.Get("validate")
		if tag != "" {
			v.validateField(field, tag, fullPath, errors)
		}

		// Recursively validate nested structs
		if field.Kind() == reflect.Struct {
			v.validateStruct(field, fullPath, errors)
		} else if field.Kind() == reflect.Ptr {
			if !field.IsNil() && field.Elem().Kind() == reflect.Struct {
				v.validateStruct(field.Elem(), fullPath, errors)
			}
		} else if field.Kind() == reflect.Slice || field.Kind() == reflect.Array {
			for j := 0; j < field.Len(); j++ {
				elem := field.Index(j)
				elemPath := fmt.Sprintf("%s[%d]", fullPath, j)
				if elem.Kind() == reflect.Struct {
					v.validateStruct(elem, elemPath, errors)
				} else if elem.Kind() == reflect.Ptr && !elem.IsNil() && elem.Elem().Kind() == reflect.Struct {
					v.validateStruct(elem.Elem(), elemPath, errors)
				}
			}
		} else if field.Kind() == reflect.Map {
			for _, key := range field.MapKeys() {
				elem := field.MapIndex(key)
				elemPath := fmt.Sprintf("%s[%v]", fullPath, key)
				if elem.Kind() == reflect.Struct {
					v.validateStruct(elem, elemPath, errors)
				} else if elem.Kind() == reflect.Ptr && !elem.IsNil() && elem.Elem().Kind() == reflect.Struct {
					v.validateStruct(elem.Elem(), elemPath, errors)
				}
			}
		}
	}
}

func (v *Validator) validateField(field reflect.Value, tag string, path string, errors *ValidationErrors) {
	tags := strings.Split(tag, ",")
	for _, t := range tags {
		parts := strings.SplitN(t, "=", 2)
		tagName := strings.TrimSpace(parts[0])
		param := ""
		if len(parts) > 1 {
			param = strings.TrimSpace(parts[1])
		}

		if fn, ok := v.validations[tagName]; ok {
			fl := &fieldLevel{field: field, param: param}
			if !fn(fl) {
				*errors = append(*errors, ValidationError{
					Field:   path,
					Tag:     tagName,
					Param:   param,
					Value:   field.Interface(),
					Message: fmt.Sprintf("Field '%s' failed validation for tag '%s'", path, tagName),
				})
			}
		}
	}
}
