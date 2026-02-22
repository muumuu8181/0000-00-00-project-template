package tests

import (
	"bytes"
	"strings"
	"testing"

	"github.com/generic/362-csv-processor-go/src/csvproc"
)

func TestPipeline_Integration(t *testing.T) {
	// Scenario:
	// Users CSV: id,name,role
	// Activity CSV: user_id,action
	// Filter users by role=admin
	// Join with activity
	// Map to uppercase action
	// Write result

	users := `id,name,role
1,Alice,admin
2,Bob,user
3,Charlie,admin`

	activity := `user_id,action
1,login
1,logout
2,view
3,edit`

	userProc, err := csvproc.NewProcessor(strings.NewReader(users))
	if err != nil {
		t.Fatalf("Failed to create user processor: %v", err)
	}

	activityProc, err := csvproc.NewProcessor(strings.NewReader(activity))
	if err != nil {
		t.Fatalf("Failed to create activity processor: %v", err)
	}

	// Filter admins
	admins := userProc.Filter(func(row []string) bool {
		return len(row) > 2 && row[2] == "admin"
	})

	// Join with activity on id (0) == user_id (0)
	// Note: Join consumes the right processor (activityProc) entirely into memory.
	joined, err := admins.Join(activityProc, 0, 0)
	if err != nil {
		t.Fatalf("Join failed: %v", err)
	}

	// Map action to uppercase
	// Joined schema: id,name,role,user_id,action
	// index 4 is action
	final := joined.Map(func(row []string) []string {
		if len(row) > 4 {
			row[4] = strings.ToUpper(row[4])
		}
		return row
	})

	var buf bytes.Buffer
	if err := final.Write(&buf); err != nil {
		t.Fatalf("Write failed: %v", err)
	}

	// Expected:
	// 1,Alice,admin joined with 1,login -> LOGIN
	// 1,Alice,admin joined with 1,logout -> LOGOUT
	// 2,Bob,user -> filtered out before join, so no match.
	// 3,Charlie,admin joined with 3,edit -> EDIT

	expectedLines := []string{
		"id,name,role,user_id,action",
		"1,Alice,admin,1,LOGIN",
		"1,Alice,admin,1,LOGOUT",
		"3,Charlie,admin,3,EDIT",
	}
	expected := strings.Join(expectedLines, "\n") + "\n"

	// Split lines to compare regardless of potential ordering differences if implementation changes (though it shouldn't)
	// But strictly, strings must match.
	if strings.TrimSpace(buf.String()) != strings.TrimSpace(expected) {
		t.Errorf("Expected:\n%q\nGot:\n%q", expected, buf.String())
	}
}
