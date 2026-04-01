package tests

import (
	"bytes"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"187-profile-service-go/src/api"
	"187-profile-service-go/src/api/handlers"
	"187-profile-service-go/src/infrastructure"
	"187-profile-service-go/src/repository"
	"187-profile-service-go/src/service"

	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
)

func setupIntegration() (*gin.Engine, *sqlx.DB) {
	gin.SetMode(gin.TestMode)
	db, err := infrastructure.NewDBConnection(":memory:")
	if err != nil {
		panic(err)
	}
	if err := infrastructure.RunMigrations(db, "../src/migrations/schema.sql"); err != nil {
		panic(err)
	}

	repoT := repository.NewTenantRepository(db)
	repoP := repository.NewProfileRepository(db)

	svcT := service.NewTenantService(repoT)
	svcP := service.NewProfileService(repoP, repoT)
	// Use a temp dir for uploads
	_ = os.MkdirAll("../uploads_test", 0755)
	svcF, err := service.NewFileService("../uploads_test")
	if err != nil {
		panic(err)
	}

	hT := handlers.NewTenantHandler(svcT)
	hP := handlers.NewProfileHandler(svcP, svcF)

	router := api.NewRouter(hT, hP)
	return router.Engine, db
}

func TestIntegration_CreateTenant(t *testing.T) {
	r, db := setupIntegration()
	defer db.Close()
	defer os.RemoveAll("../uploads_test")

	payload := map[string]interface{}{
		"name":   "Test Tenant",
		"schema": map[string]interface{}{"type": "object", "properties": map[string]interface{}{"name": map[string]interface{}{"type": "string"}}},
	}
	body, _ := json.Marshal(payload)

	req, _ := http.NewRequest("POST", "/tenants", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Errorf("Expected 201 Created, got %d. Body: %s", w.Code, w.Body.String())
	}
}

func TestIntegration_ProfileFlow(t *testing.T) {
	r, db := setupIntegration()
	defer db.Close()
	defer os.RemoveAll("../uploads_test")

	// 1. Create Tenant
	schema := map[string]interface{}{
		"type": "object",
		"properties": map[string]interface{}{
			"bio": map[string]interface{}{"type": "string"},
		},
	}
	tPayload := map[string]interface{}{
		"name":   "Test Tenant",
		"schema": schema,
	}
	tBody, _ := json.Marshal(tPayload)
	tReq, _ := http.NewRequest("POST", "/tenants", bytes.NewBuffer(tBody))
	tw := httptest.NewRecorder()
	r.ServeHTTP(tw, tReq)

	if tw.Code != http.StatusCreated {
		t.Fatalf("Failed to create tenant: %s", tw.Body.String())
	}

	var tenantResp map[string]interface{}
	_ = json.Unmarshal(tw.Body.Bytes(), &tenantResp)
	tenantID := tenantResp["id"].(string)

	// 2. Create Profile
	body := new(bytes.Buffer)
	writer := multipart.NewWriter(body)
	_ = writer.WriteField("tenant_id", tenantID)
	_ = writer.WriteField("user_id", "user1")
	_ = writer.WriteField("handle", "handle1")
	_ = writer.WriteField("data", `{"bio": "Hello World"}`)

	part, _ := writer.CreateFormFile("avatar", "avatar.jpg")
	part.Write([]byte("fake image data"))
	writer.Close()

	req, _ := http.NewRequest("POST", "/profiles", body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("Expected 201 Created, got %d. Body: %s", w.Code, w.Body.String())
	}

	var profileResp map[string]interface{}
	_ = json.Unmarshal(w.Body.Bytes(), &profileResp)
	profileID := profileResp["id"].(string)

	if profileResp["avatar_url"] == "" {
		t.Error("Expected avatar_url to be present")
	}

	// 3. Get Profile
	reqGet, _ := http.NewRequest("GET", "/profiles/"+profileID, nil)
	wGet := httptest.NewRecorder()
	r.ServeHTTP(wGet, reqGet)
	if wGet.Code != http.StatusOK {
		t.Errorf("Expected 200 OK, got %d", wGet.Code)
	}

	// 4. Update Profile
	uBody := new(bytes.Buffer)
	uWriter := multipart.NewWriter(uBody)
	_ = uWriter.WriteField("data", `{"bio": "Updated Bio"}`)
	uWriter.Close()

	reqUp, _ := http.NewRequest("PUT", "/profiles/"+profileID, uBody)
	reqUp.Header.Set("Content-Type", uWriter.FormDataContentType())
	wUp := httptest.NewRecorder()
	r.ServeHTTP(wUp, reqUp)

	if wUp.Code != http.StatusOK {
		t.Errorf("Expected 200 OK, got %d. Body: %s", wUp.Code, wUp.Body.String())
	}

	var updateResp map[string]interface{}
	_ = json.Unmarshal(wUp.Body.Bytes(), &updateResp)
	dataMap := updateResp["data"].(map[string]interface{})
	if dataMap["bio"] != "Updated Bio" {
		t.Errorf("Expected bio to be updated, got %v", dataMap["bio"])
	}
}
