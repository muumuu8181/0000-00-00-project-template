package handlers

import (
	"encoding/json"
	"net/http"

	"187-profile-service-go/src/service"

	"github.com/gin-gonic/gin"
)

// ProfileHandler handles HTTP requests for profile operations.
type ProfileHandler struct {
	ProfileService *service.ProfileService
	FileService    *service.FileService
}

// NewProfileHandler creates a new ProfileHandler.
func NewProfileHandler(p *service.ProfileService, f *service.FileService) *ProfileHandler {
	return &ProfileHandler{ProfileService: p, FileService: f}
}

// CreateProfileRequest defines the form data for creating a profile.
type CreateProfileRequest struct {
	TenantID    string `form:"tenant_id" binding:"required"`
	UserID      string `form:"user_id" binding:"required"`
	Handle      string `form:"handle" binding:"required"`
	Data        string `form:"data" binding:"required"` // JSON string
	Preferences string `form:"preferences"`             // JSON string
}

// Create handles POST /profiles.
// It supports multipart/form-data for avatar upload and structured JSON fields.
func (h *ProfileHandler) Create(c *gin.Context) {
	var req CreateProfileRequest
	if err := c.ShouldBind(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Parse JSON fields
	var dataMap map[string]interface{}
	if err := json.Unmarshal([]byte(req.Data), &dataMap); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid json in data field"})
		return
	}

	var prefsMap map[string]interface{}
	if req.Preferences != "" {
		if err := json.Unmarshal([]byte(req.Preferences), &prefsMap); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid json in preferences field"})
			return
		}
	}

	// Handle Avatar Upload
	avatarURL := ""
	file, header, err := c.Request.FormFile("avatar")
	if err == nil {
		defer file.Close()
		uploadedPath, err := h.FileService.UploadAvatar(file, header)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to upload avatar"})
			return
		}
		// Assuming we serve uploads under /uploads/
		avatarURL = "/uploads/" + uploadedPath
	} else if err != http.ErrMissingFile {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	profile, err := h.ProfileService.CreateProfile(req.TenantID, req.UserID, req.Handle, dataMap, prefsMap, avatarURL)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, profile)
}

// Get handles GET /profiles/:id.
func (h *ProfileHandler) Get(c *gin.Context) {
	id := c.Param("id")
	profile, err := h.ProfileService.GetProfile(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "profile not found"})
		return
	}
	c.JSON(http.StatusOK, profile)
}

// UpdateProfileRequest defines the form data for updating a profile.
type UpdateProfileRequest struct {
	Data        string `form:"data"`
	Preferences string `form:"preferences"`
}

// Update handles PUT /profiles/:id.
func (h *ProfileHandler) Update(c *gin.Context) {
	id := c.Param("id")
	var req UpdateProfileRequest
	if err := c.ShouldBind(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var dataMap map[string]interface{}
	if req.Data != "" {
		if err := json.Unmarshal([]byte(req.Data), &dataMap); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid json in data field"})
			return
		}
	}

	var prefsMap map[string]interface{}
	if req.Preferences != "" {
		if err := json.Unmarshal([]byte(req.Preferences), &prefsMap); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid json in preferences field"})
			return
		}
	}

	avatarURL := ""
	file, header, err := c.Request.FormFile("avatar")
	if err == nil {
		defer file.Close()
		uploadedPath, err := h.FileService.UploadAvatar(file, header)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to upload avatar"})
			return
		}
		avatarURL = "/uploads/" + uploadedPath
	}

	profile, err := h.ProfileService.UpdateProfile(id, dataMap, prefsMap, avatarURL)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, profile)
}
