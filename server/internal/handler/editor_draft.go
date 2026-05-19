package handler

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"poster-server/internal/config"
	"poster-server/internal/middleware"
	"poster-server/internal/model"
)

const maxEditorDraftBytes = 2 * 1024 * 1024

type EditorDraftHandler struct {
	db  *gorm.DB
	cfg config.Config
}

func NewEditorDraftHandler(db *gorm.DB, cfg config.Config) *EditorDraftHandler {
	return &EditorDraftHandler{db: db, cfg: cfg}
}

type saveEditorDraftRequest struct {
	Draft json.RawMessage `json:"draft" binding:"required"`
}

func (h *EditorDraftHandler) Get(c *gin.Context) {
	userID := middleware.CurrentUserID(c)
	var record model.EditorDraft
	err := h.db.Where("user_id = ?", userID).First(&record).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusOK, gin.H{"draft": nil})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to load editor draft"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"draft":     json.RawMessage(record.DraftJSON),
		"updatedAt": record.UpdatedAt.UTC().Format(time.RFC3339),
	})
}

func (h *EditorDraftHandler) Save(c *gin.Context) {
	var req saveEditorDraftRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid editor draft"})
		return
	}
	if len(req.Draft) == 0 || len(req.Draft) > maxEditorDraftBytes {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Editor draft is too large"})
		return
	}

	userID := middleware.CurrentUserID(c)
	if err := h.validateDraft(userID, req.Draft); err != nil {
		c.JSON(http.StatusForbidden, gin.H{"message": err.Error()})
		return
	}

	now := time.Now()
	record := model.EditorDraft{
		UserID:    userID,
		DraftJSON: string(req.Draft),
		UpdatedAt: now,
	}
	err := h.db.Clauses(clause.OnConflict{
		Columns: []clause.Column{{Name: "user_id"}},
		DoUpdates: clause.Assignments(map[string]any{
			"draft_json": record.DraftJSON,
			"updated_at": now,
		}),
	}).Create(&record).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to save editor draft"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"draft":     json.RawMessage(record.DraftJSON),
		"updatedAt": now.UTC().Format(time.RFC3339),
	})
}

func (h *EditorDraftHandler) Delete(c *gin.Context) {
	result := h.db.Where("user_id = ?", middleware.CurrentUserID(c)).Delete(&model.EditorDraft{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to delete editor draft"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"deleted": result.RowsAffected})
}

func (h *EditorDraftHandler) validateDraft(userID uint, draft json.RawMessage) error {
	var payload struct {
		Elements []struct {
			Type   string `json:"type"`
			OSSKey string `json:"ossKey"`
		} `json:"elements"`
	}
	if err := json.Unmarshal(draft, &payload); err != nil {
		return err
	}
	for _, element := range payload.Elements {
		if element.Type != "image" || strings.TrimSpace(element.OSSKey) == "" {
			continue
		}
		if !belongsToUserOSSDir(h.cfg, userID, strings.TrimSpace(element.OSSKey)) {
			return errNoDraftImagePermission{}
		}
	}
	return nil
}

type errNoDraftImagePermission struct{}

func (errNoDraftImagePermission) Error() string {
	return "No permission to save this draft image"
}
