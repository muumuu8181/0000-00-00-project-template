package handlers

import (
	"encoding/json"
	"net/http"

	"187-profile-service-go/src/service"

	"github.com/gin-gonic/gin"
)

// TenantHandler handles HTTP requests for tenant operations.
type TenantHandler struct {
	Service *service.TenantService
}

// NewTenantHandler creates a new TenantHandler.
func NewTenantHandler(s *service.TenantService) *TenantHandler {
	return &TenantHandler{Service: s}
}

// CreateTenantRequest defines the payload for creating a tenant.
type CreateTenantRequest struct {
	Name   string          `json:"name" binding:"required"`
	Schema json.RawMessage `json:"schema" binding:"required"`
}

// Create handles POST /tenants.
func (h *TenantHandler) Create(c *gin.Context) {
	var req CreateTenantRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tenant, err := h.Service.CreateTenant(req.Name, string(req.Schema))
	if err != nil {
		// Ideally check if it's a validation error
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, tenant)
}

// Get handles GET /tenants/:id.
func (h *TenantHandler) Get(c *gin.Context) {
	id := c.Param("id")
	tenant, err := h.Service.GetTenant(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "tenant not found"})
		return
	}
	c.JSON(http.StatusOK, tenant)
}
