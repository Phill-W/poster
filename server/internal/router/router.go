package router

import (
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"poster-server/internal/config"
	"poster-server/internal/handler"
	"poster-server/internal/middleware"
)

func Setup(db *gorm.DB, cfg config.Config) *gin.Engine {
	r := gin.Default()

	authHandler := handler.NewAuthHandler(db, cfg)
	ossHandler := handler.NewOSSHandler(cfg)
	aiHandler := handler.NewAIHandler(db, cfg)
	imageAssetHandler := handler.NewImageAssetHandler(db, cfg)
	editorDraftHandler := handler.NewEditorDraftHandler(db, cfg)
	auth := middleware.Auth(cfg.JWTSecret)

	api := r.Group("/api")
	api.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})
	api.POST("/register", authHandler.Register)
	api.POST("/login", authHandler.Login)

	ossRoutes := api.Group("/oss", auth)
	ossRoutes.POST("/policy", ossHandler.CreatePolicy)
	ossRoutes.GET("/sign", ossHandler.Sign)

	aiRoutes := api.Group("/ai", auth)
	aiRoutes.POST("/tasks", aiHandler.CreateTask)
	aiRoutes.GET("/tasks/:taskId", aiHandler.GetTask)

	assetRoutes := api.Group("/assets", auth)
	assetRoutes.GET("/images", imageAssetHandler.List)
	assetRoutes.POST("/images", imageAssetHandler.Create)
	assetRoutes.DELETE("/images", imageAssetHandler.DeleteBySource)

	editorRoutes := api.Group("/editor", auth)
	editorRoutes.GET("/draft", editorDraftHandler.Get)
	editorRoutes.PUT("/draft", editorDraftHandler.Save)
	editorRoutes.DELETE("/draft", editorDraftHandler.Delete)

	return r
}
