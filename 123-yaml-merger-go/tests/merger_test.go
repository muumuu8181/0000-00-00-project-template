package tests

import (
	"testing"

	"github.com/generic/yaml-merger/src/merger"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gopkg.in/yaml.v3"
)

func TestDeepMerge_Basic(t *testing.T) {
	m := merger.NewMerger(merger.ArrayAppend)

	targetYAML := `
key1: value1
nested:
  key2: value2
list:
  - item1
`
	sourceYAML := `
key1: value1-new
nested:
  key3: value3
list:
  - item2
`
	var target, source map[string]interface{}
	require.NoError(t, yaml.Unmarshal([]byte(targetYAML), &target))
	require.NoError(t, yaml.Unmarshal([]byte(sourceYAML), &source))

	err := m.DeepMerge(target, source)
	require.NoError(t, err)

	assert.Equal(t, "value1-new", target["key1"])

	nested := target["nested"].(map[string]interface{})
	assert.Equal(t, "value2", nested["key2"])
	assert.Equal(t, "value3", nested["key3"])

	list := target["list"].([]interface{})
	assert.Len(t, list, 2)
	assert.Equal(t, "item1", list[0])
	assert.Equal(t, "item2", list[1])
}

func TestDeepMerge_ArrayReplace(t *testing.T) {
	m := merger.NewMerger(merger.ArrayReplace)

	targetYAML := `
list:
  - item1
`
	sourceYAML := `
list:
  - item2
`
	var target, source map[string]interface{}
	require.NoError(t, yaml.Unmarshal([]byte(targetYAML), &target))
	require.NoError(t, yaml.Unmarshal([]byte(sourceYAML), &source))

	err := m.DeepMerge(target, source)
	require.NoError(t, err)

	list := target["list"].([]interface{})
	assert.Len(t, list, 1)
	assert.Equal(t, "item2", list[0])
}

func TestApplyOverrides(t *testing.T) {
	m := merger.NewMerger(merger.ArrayAppend)

	target := map[string]interface{}{
		"server": map[string]interface{}{
			"port": 80,
		},
		"debug": false,
	}

	overrides := []string{
		"server.port=8080",
		"debug=true",
		"new.key=value",
	}

	err := m.ApplyOverrides(target, overrides)
	require.NoError(t, err)

	server := target["server"].(map[string]interface{})
	// JSON unmarshal of 8080 makes it float64, so we expect float64
	assert.Equal(t, float64(8080), server["port"])
	assert.Equal(t, true, target["debug"])

	newKey := target["new"].(map[string]interface{})
	assert.Equal(t, "value", newKey["key"])
}

func TestApplyOverrides_NestedCreation(t *testing.T) {
	m := merger.NewMerger(merger.ArrayAppend)
	target := make(map[string]interface{})

	overrides := []string{"a.b.c=foo"}
	err := m.ApplyOverrides(target, overrides)
	require.NoError(t, err)

	a := target["a"].(map[string]interface{})
	b := a["b"].(map[string]interface{})
	assert.Equal(t, "foo", b["c"])
}
