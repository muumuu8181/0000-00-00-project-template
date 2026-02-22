package validator

import (
	"fmt"
	"reflect"
)

// Builder allows constructing validations programmatically
type Builder struct {
	v      *Validator
	fields []*fieldValidation
}

type fieldValidation struct {
	name  string
	val   interface{}
	rules []rule
}

type rule struct {
	tag   string
	param string
}

// NewBuilder creates a new validation builder
func NewBuilder() *Builder {
	return &Builder{
		v:      New(),
		fields: make([]*fieldValidation, 0),
	}
}

// RegisterValidation registers a custom validation function on the builder's validator
func (b *Builder) RegisterValidation(tag string, fn ValidatorFunc) {
	b.v.RegisterValidation(tag, fn)
}

// Field adds a field to validate
func (b *Builder) Field(name string, val interface{}) *FieldBuilder {
	fv := &fieldValidation{
		name:  name,
		val:   val,
		rules: make([]rule, 0),
	}
	b.fields = append(b.fields, fv)
	return &FieldBuilder{
		builder: b,
		current: fv,
	}
}

// Validate executes all validations
func (b *Builder) Validate() error {
	var errors ValidationErrors
	for _, fv := range b.fields {
		val := reflect.ValueOf(fv.val)
		for _, r := range fv.rules {
			if fn, ok := b.v.validations[r.tag]; ok {
				fl := &fieldLevel{field: val, param: r.param}
				if !fn(fl) {
					errors = append(errors, ValidationError{
						Field:   fv.name,
						Tag:     r.tag,
						Param:   r.param,
						Value:   fv.val,
						Message: fmt.Sprintf("Field '%s' failed validation for tag '%s'", fv.name, r.tag),
					})
				}
			}
		}
	}
	if len(errors) > 0 {
		return errors
	}
	return nil
}

// FieldBuilder helps build validation rules for a specific field
type FieldBuilder struct {
	builder *Builder
	current *fieldValidation
}

// Required adds the 'required' rule
func (fb *FieldBuilder) Required() *FieldBuilder {
	fb.current.rules = append(fb.current.rules, rule{tag: "required"})
	return fb
}

// Min adds the 'min' rule
func (fb *FieldBuilder) Min(val interface{}) *FieldBuilder {
	fb.current.rules = append(fb.current.rules, rule{tag: "min", param: fmt.Sprintf("%v", val)})
	return fb
}

// Max adds the 'max' rule
func (fb *FieldBuilder) Max(val interface{}) *FieldBuilder {
	fb.current.rules = append(fb.current.rules, rule{tag: "max", param: fmt.Sprintf("%v", val)})
	return fb
}

// Len adds the 'len' rule
func (fb *FieldBuilder) Len(val interface{}) *FieldBuilder {
	fb.current.rules = append(fb.current.rules, rule{tag: "len", param: fmt.Sprintf("%v", val)})
	return fb
}

// Regex adds the 'regex' rule
func (fb *FieldBuilder) Regex(pattern string) *FieldBuilder {
	fb.current.rules = append(fb.current.rules, rule{tag: "regex", param: pattern})
	return fb
}

// Email adds the 'email' rule
func (fb *FieldBuilder) Email() *FieldBuilder {
	fb.current.rules = append(fb.current.rules, rule{tag: "email"})
	return fb
}

// Custom adds a custom rule
func (fb *FieldBuilder) Custom(tag string, param string) *FieldBuilder {
	fb.current.rules = append(fb.current.rules, rule{tag: tag, param: param})
	return fb
}

// Field allows chaining another field validation
func (fb *FieldBuilder) Field(name string, val interface{}) *FieldBuilder {
	return fb.builder.Field(name, val)
}

// Validate executes all validations
func (fb *FieldBuilder) Validate() error {
	return fb.builder.Validate()
}
