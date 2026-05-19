package handler

import (
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/aliyun/aliyun-oss-go-sdk/oss"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"poster-server/internal/config"
	"poster-server/internal/middleware"
	"poster-server/internal/model"
)

const (
	imageSourceUpload = "upload"
	imageSourceAI     = "ai"
)

type ImageAssetHandler struct {
	db  *gorm.DB
	cfg config.Config
}

func NewImageAssetHandler(db *gorm.DB, cfg config.Config) *ImageAssetHandler {
	return &ImageAssetHandler{db: db, cfg: cfg}
}

type imageAssetsResponse struct {
	Uploads     []aiImageAsset `json:"uploads"`
	AIGenerated []aiImageAsset `json:"aiGenerated"`
}

type saveImageAssetRequest struct {
	ID             string `json:"id"`
	Name           string `json:"name"`
	Source         string `json:"source"`
	OSSKey         string `json:"ossKey"`
	Width          int    `json:"width"`
	Height         int    `json:"height"`
	Size           int64  `json:"size"`
	MimeType       string `json:"mimeType"`
	Prompt         string `json:"prompt"`
	Style          string `json:"style"`
	Ratio          string `json:"ratio"`
	Model          string `json:"model"`
	NegativePrompt string `json:"negativePrompt"`
	CreatedAt      string `json:"createdAt"`
}

func (h *ImageAssetHandler) List(c *gin.Context) {
	var records []model.ImageAsset
	if err := h.db.
		Where("user_id = ?", middleware.CurrentUserID(c)).
		Order("created_at DESC").
		Find(&records).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to load image assets"})
		return
	}

	response := imageAssetsResponse{
		Uploads:     []aiImageAsset{},
		AIGenerated: []aiImageAsset{},
	}
	for _, record := range records {
		asset, err := h.assetResponse(record)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to sign image assets"})
			return
		}
		if record.Source == imageSourceAI {
			response.AIGenerated = append(response.AIGenerated, asset)
		} else if record.Source == imageSourceUpload {
			response.Uploads = append(response.Uploads, asset)
		}
	}

	c.JSON(http.StatusOK, response)
}

func (h *ImageAssetHandler) Create(c *gin.Context) {
	var req saveImageAssetRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid image asset"})
		return
	}

	userID := middleware.CurrentUserID(c)
	record, err := h.recordFromRequest(userID, req)
	if err != nil {
		status := http.StatusBadRequest
		if strings.Contains(err.Error(), "permission") {
			status = http.StatusForbidden
		}
		c.JSON(status, gin.H{"message": err.Error()})
		return
	}

	if err := h.db.Create(&record).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to save image asset"})
		return
	}
	asset, err := h.assetResponse(record)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to sign image asset"})
		return
	}

	c.JSON(http.StatusCreated, asset)
}

func (h *ImageAssetHandler) DeleteBySource(c *gin.Context) {
	source := strings.TrimSpace(c.Query("source"))
	if !isImageAssetSource(source) {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid image asset source"})
		return
	}

	result := h.db.
		Where("user_id = ? AND source = ?", middleware.CurrentUserID(c), source).
		Delete(&model.ImageAsset{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to clear image assets"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"deleted": result.RowsAffected})
}

func (h *ImageAssetHandler) recordFromRequest(userID uint, req saveImageAssetRequest) (model.ImageAsset, error) {
	source := strings.TrimSpace(req.Source)
	if !isImageAssetSource(source) {
		return model.ImageAsset{}, fmt.Errorf("Invalid image asset source")
	}

	ossKey := strings.TrimSpace(req.OSSKey)
	if !belongsToUserOSSDir(h.cfg, userID, ossKey) {
		return model.ImageAsset{}, fmt.Errorf("No permission to save this image asset")
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		name = "image"
	}
	if len([]rune(name)) > 80 {
		name = string([]rune(name)[:80])
	}

	id := strings.TrimSpace(req.ID)
	if id == "" {
		id = newImageAssetID(source)
	}

	createdAt := time.Now()
	if req.CreatedAt != "" {
		if parsed, err := time.Parse(time.RFC3339, req.CreatedAt); err == nil {
			createdAt = parsed
		}
	}

	return model.ImageAsset{
		ID:             id,
		UserID:         userID,
		Source:         source,
		Name:           name,
		OSSKey:         ossKey,
		Width:          req.Width,
		Height:         req.Height,
		Size:           req.Size,
		MimeType:       strings.TrimSpace(req.MimeType),
		Prompt:         strings.TrimSpace(req.Prompt),
		Style:          strings.TrimSpace(req.Style),
		Ratio:          strings.TrimSpace(req.Ratio),
		AIModel:        strings.TrimSpace(req.Model),
		NegativePrompt: strings.TrimSpace(req.NegativePrompt),
		CreatedAt:      createdAt,
	}, nil
}

func (h *ImageAssetHandler) assetResponse(record model.ImageAsset) (aiImageAsset, error) {
	signedURL, err := signImageAssetURL(h.cfg, record.OSSKey)
	if err != nil {
		return aiImageAsset{}, err
	}

	return aiImageAsset{
		ID:             record.ID,
		Name:           record.Name,
		Source:         record.Source,
		URL:            signedURL,
		ThumbnailURL:   signedURL,
		OSSKey:         record.OSSKey,
		Width:          record.Width,
		Height:         record.Height,
		Size:           record.Size,
		MimeType:       record.MimeType,
		Prompt:         record.Prompt,
		Style:          record.Style,
		Ratio:          record.Ratio,
		Model:          record.AIModel,
		NegativePrompt: record.NegativePrompt,
		CreatedAt:      record.CreatedAt.Format(time.RFC3339),
	}, nil
}

func persistImageAsset(db *gorm.DB, cfg config.Config, userID uint, asset aiImageAsset) error {
	if asset.ID == "" {
		asset.ID = newImageAssetID(asset.Source)
	}
	if asset.Name == "" {
		asset.Name = "image"
	}
	if !isImageAssetSource(asset.Source) {
		return fmt.Errorf("Invalid image asset source")
	}
	if !belongsToUserOSSDir(cfg, userID, asset.OSSKey) {
		return fmt.Errorf("No permission to save this image asset")
	}

	createdAt := time.Now()
	if asset.CreatedAt != "" {
		if parsed, err := time.Parse(time.RFC3339, asset.CreatedAt); err == nil {
			createdAt = parsed
		}
	}

	return db.Create(&model.ImageAsset{
		ID:             asset.ID,
		UserID:         userID,
		Source:         asset.Source,
		Name:           asset.Name,
		OSSKey:         asset.OSSKey,
		Width:          asset.Width,
		Height:         asset.Height,
		Size:           asset.Size,
		MimeType:       asset.MimeType,
		Prompt:         asset.Prompt,
		Style:          asset.Style,
		Ratio:          asset.Ratio,
		AIModel:        asset.Model,
		NegativePrompt: asset.NegativePrompt,
		CreatedAt:      createdAt,
	}).Error
}

func belongsToUserOSSDir(cfg config.Config, userID uint, objectKey string) bool {
	prefix := fmt.Sprintf("%s%d/", cfg.OSSUploadDir, userID)
	return objectKey != "" && strings.HasPrefix(objectKey, prefix)
}

func isImageAssetSource(source string) bool {
	return source == imageSourceUpload || source == imageSourceAI
}

func newImageAssetID(source string) string {
	if source == "" {
		source = "image"
	}
	return fmt.Sprintf("asset_%s_%d_%s", source, time.Now().UnixMilli(), randomHex(4))
}

func signImageAssetURL(cfg config.Config, objectKey string) (string, error) {
	client, err := oss.New(cfg.OSSEndpoint(), cfg.OSSAccessKeyID, cfg.OSSAccessKeySecret)
	if err != nil {
		return "", err
	}
	bucket, err := client.Bucket(cfg.OSSBucket)
	if err != nil {
		return "", err
	}
	return bucket.SignURL(objectKey, oss.HTTPGet, int64(cfg.OSSPreviewExpire.Seconds()))
}
