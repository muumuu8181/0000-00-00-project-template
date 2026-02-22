package csvproc

import (
	"bytes"
	"fmt"
	"strings"
	"testing"
)

func TestProcessor_Filter(t *testing.T) {
	input := `id,name,age
1,Alice,30
2,Bob,25
3,Charlie,35`

	proc, err := NewProcessor(strings.NewReader(input))
	if err != nil {
		t.Fatalf("NewProcessor failed: %v", err)
	}

	filtered := proc.Filter(func(row []string) bool {
		return row[2] > "30" // strictly greater, strings: "35" > "30", "25" < "30"
	})

	var buf bytes.Buffer
	if err := filtered.Write(&buf); err != nil {
		t.Fatalf("Write failed: %v", err)
	}

	expected := "id,name,age\n3,Charlie,35\n"
	if buf.String() != expected {
		t.Errorf("Expected %q, got %q", expected, buf.String())
	}
}

func TestProcessor_Map(t *testing.T) {
	input := `id,name
1,alice
2,bob`

	proc, _ := NewProcessor(strings.NewReader(input))
	mapped := proc.Map(func(row []string) []string {
		row[1] = strings.ToUpper(row[1])
		return row
	})

	var buf bytes.Buffer
	if err := mapped.Write(&buf); err != nil {
		t.Fatalf("Write failed: %v", err)
	}

	expected := "id,name\n1,ALICE\n2,BOB\n"
	if buf.String() != expected {
		t.Errorf("Expected %q, got %q", expected, buf.String())
	}
}

func TestProcessor_Reduce(t *testing.T) {
	input := `val
10
20
30`
	proc, _ := NewProcessor(strings.NewReader(input))
	sum, err := proc.Reduce(0, func(acc interface{}, row []string) interface{} {
		v := 0
		fmt.Sscanf(row[0], "%d", &v)
		return acc.(int) + v
	})
	if err != nil {
		t.Fatalf("Reduce failed: %v", err)
	}
	if sum != 60 {
		t.Errorf("Expected 60, got %v", sum)
	}
}

func TestProcessor_Join(t *testing.T) {
	leftInput := `id,val
1,A
2,B
3,C`
	rightInput := `id,desc
1,First
3,Third`

	leftProc, _ := NewProcessor(strings.NewReader(leftInput))
	rightProc, _ := NewProcessor(strings.NewReader(rightInput))

	// Join on 'id' (index 0 for both)
	joined, err := leftProc.Join(rightProc, 0, 0)
	if err != nil {
		t.Fatalf("Join failed: %v", err)
	}

	var buf bytes.Buffer
	if err := joined.Write(&buf); err != nil {
		t.Fatalf("Write failed: %v", err)
	}

	// Join logic: Left stream order preserved.
	// 1 matches -> emit (1,A,1,First)
	// 2 matches nothing -> skip (Inner Join)
	// 3 matches -> emit (3,C,3,Third)
	expected := "id,val,id,desc\n1,A,1,First\n3,C,3,Third\n"
	if buf.String() != expected {
		t.Errorf("Expected %q, got %q", expected, buf.String())
	}
}

func TestProcessor_SetHeaders(t *testing.T) {
	input := `old1,old2
v1,v2`
	proc, _ := NewProcessor(strings.NewReader(input))
	proc = proc.SetHeaders([]string{"new1", "new2"})

	var buf bytes.Buffer
	if err := proc.Write(&buf); err != nil {
		t.Fatalf("Write failed: %v", err)
	}

	expected := "new1,new2\nv1,v2\n"
	if buf.String() != expected {
		t.Errorf("Expected %q, got %q", expected, buf.String())
	}
}

func TestProcessor_Join_MultiMatch(t *testing.T) {
	leftInput := `id,val
1,A`
	rightInput := `id,desc
1,First
1,Second`

	leftProc, _ := NewProcessor(strings.NewReader(leftInput))
	rightProc, _ := NewProcessor(strings.NewReader(rightInput))

	joined, err := leftProc.Join(rightProc, 0, 0)
	if err != nil {
		t.Fatalf("Join failed: %v", err)
	}

	var buf bytes.Buffer
	if err := joined.Write(&buf); err != nil {
		t.Fatalf("Write failed: %v", err)
	}

	// Should produce Cartesian product for key '1'
	expected := "id,val,id,desc\n1,A,1,First\n1,A,1,Second\n"
	if buf.String() != expected {
		t.Errorf("Expected %q, got %q", expected, buf.String())
	}
}
