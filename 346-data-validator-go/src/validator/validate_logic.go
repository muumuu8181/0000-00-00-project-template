package validator

import (
	"reflect"
	"regexp"
	"strconv"
	"strings"
)

var (
	emailRegex = regexp.MustCompile(`^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$`)
)

func (v *Validator) registerDefaultValidators() {
	v.RegisterValidation("required", validateRequired)
	v.RegisterValidation("min", validateMin)
	v.RegisterValidation("max", validateMax)
	v.RegisterValidation("len", validateLen)
	v.RegisterValidation("regex", validateRegex)
	v.RegisterValidation("email", validateEmail)
}

func validateRequired(fl FieldLevel) bool {
	field := fl.Field()
	// Handle nil pointers gracefully
	if field.Kind() == reflect.Ptr && field.IsNil() {
		return false
	}

	switch field.Kind() {
	case reflect.String:
		return field.String() != ""
	case reflect.Slice, reflect.Map, reflect.Array:
		return field.Len() > 0
	case reflect.Ptr, reflect.Interface:
		return !field.IsNil()
	default:
		return !field.IsZero()
	}
}

func validateMin(fl FieldLevel) bool {
	field := fl.Field()
	param, err := strconv.ParseFloat(fl.Param(), 64)
	if err != nil {
		return false // Invalid param
	}

	switch field.Kind() {
	case reflect.String:
		return float64(len(field.String())) >= param
	case reflect.Slice, reflect.Map, reflect.Array:
		return float64(field.Len()) >= param
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		return float64(field.Int()) >= param
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
		return float64(field.Uint()) >= param
	case reflect.Float32, reflect.Float64:
		return field.Float() >= param
	default:
		return false
	}
}

func validateMax(fl FieldLevel) bool {
	field := fl.Field()
	param, err := strconv.ParseFloat(fl.Param(), 64)
	if err != nil {
		return false // Invalid param
	}

	switch field.Kind() {
	case reflect.String:
		return float64(len(field.String())) <= param
	case reflect.Slice, reflect.Map, reflect.Array:
		return float64(field.Len()) <= param
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		return float64(field.Int()) <= param
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
		return float64(field.Uint()) <= param
	case reflect.Float32, reflect.Float64:
		return field.Float() <= param
	default:
		return false
	}
}

func validateLen(fl FieldLevel) bool {
	field := fl.Field()
	param, err := strconv.ParseFloat(fl.Param(), 64)
	if err != nil {
		return false // Invalid param
	}

	switch field.Kind() {
	case reflect.String:
		return float64(len(field.String())) == param
	case reflect.Slice, reflect.Map, reflect.Array:
		return float64(field.Len()) == param
	default:
		return false
	}
}

func validateRegex(fl FieldLevel) bool {
	field := fl.Field()
	if field.Kind() != reflect.String {
		return false
	}
	re, err := regexp.Compile(fl.Param())
	if err != nil {
		return false
	}
	return re.MatchString(field.String())
}

func validateEmail(fl FieldLevel) bool {
	field := fl.Field()
	if field.Kind() != reflect.String {
		return false
	}
	return emailRegex.MatchString(strings.ToLower(field.String()))
}
