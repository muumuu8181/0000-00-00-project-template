package api

import (
	"187-profile-service-go/src/api/handlers"
	"187-profile-service-go/src/api/middleware"

	"github.com/gin-gonic/gin"
)

type Router struct {
	Engine *gin.Engine
}

func NewRouter(
	tenantHandler *handlers.TenantHandler,
	profileHandler *handlers.ProfileHandler,
) *Router {
	r := gin.New()
	r.Use(gin.Recovery())
	r.Use(middleware.Logger())

	// Tenants
	tenants := r.Group("/tenants")
	{
		tenants.POST("", tenantHandler.Create)
		tenants.GET("/:id", tenantHandler.Get)
	}

	// Profiles
	profiles := r.Group("/profiles")
	{
		profiles.POST("", profileHandler.Create)
		profiles.GET("/:id", profileHandler.Get)
		profiles.PUT("/:id", profileHandler.Update)
	}

	// Serve Uploads
	r.Static("/uploads", "./uploads")

	return &Router{Engine: r}
}

func (r *Router) Run(addr string) error {
	return r.Engine.Run(addr)
}
