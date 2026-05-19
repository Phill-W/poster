package handler

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"io"
	"net/http"
	"net/url"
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
	aiStatusPending   = "pending"
	aiStatusRunning   = "running"
	aiStatusSucceeded = "succeeded"
	aiStatusFailed    = "failed"

	aiStageCallingModel = "calling_model"
	aiStagePollingModel = "polling_model"
	aiStageUploadingOSS = "uploading_oss"
	aiStageDone         = "done"
	aiStageError        = "error"

	qwenModelID     = "qwen-image-2.0-pro"
	wanxiangModelID = "wan2.7-image-pro"
)

type AIHandler struct {
	db         *gorm.DB
	cfg        config.Config
	httpClient *http.Client
}

func NewAIHandler(db *gorm.DB, cfg config.Config) *AIHandler {
	return &AIHandler{
		db:         db,
		cfg:        cfg,
		httpClient: &http.Client{},
	}
}

type aiModelSpec struct {
	Label                  string
	DashScopeName          string
	Kind                   string
	SupportsNegativePrompt bool
}

type aiSize struct {
	Width  int
	Height int
}

var aiModelSpecs = map[string]aiModelSpec{
	"qwen-pro": {Label: "Qwen Pro", DashScopeName: qwenModelID, Kind: "qwen", SupportsNegativePrompt: true},
	"wanxiang": {Label: "Tongyi Wanxiang", DashScopeName: wanxiangModelID, Kind: "wanxiang", SupportsNegativePrompt: false},
}

var aiSizeByRatio = map[string]aiSize{
	"1:1":       {Width: 2048, Height: 2048},
	"4:3":       {Width: 2368, Height: 1728},
	"3:4":       {Width: 1728, Height: 2368},
	"16:9":      {Width: 2688, Height: 1536},
	"9:16":      {Width: 1536, Height: 2688},
	"2k-square": {Width: 2048, Height: 2048},
}

type createAITaskRequest struct {
	Prompt         string `json:"prompt"`
	NegativePrompt string `json:"negativePrompt"`
	Style          string `json:"style"`
	Ratio          string `json:"ratio"`
	Width          int    `json:"width"`
	Height         int    `json:"height"`
	Model          string `json:"model"`
}

type aiTaskResponse struct {
	TaskID  string        `json:"taskId"`
	Status  string        `json:"status"`
	Stage   string        `json:"stage"`
	Message string        `json:"message"`
	Asset   *aiImageAsset `json:"asset,omitempty"`
}

type aiImageAsset struct {
	ID             string `json:"id"`
	Name           string `json:"name"`
	Source         string `json:"source"`
	URL            string `json:"url"`
	ThumbnailURL   string `json:"thumbnailUrl"`
	OSSKey         string `json:"ossKey"`
	Width          int    `json:"width"`
	Height         int    `json:"height"`
	Size           int64  `json:"size,omitempty"`
	MimeType       string `json:"mimeType,omitempty"`
	Prompt         string `json:"prompt"`
	Style          string `json:"style"`
	Ratio          string `json:"ratio"`
	Model          string `json:"model"`
	NegativePrompt string `json:"negativePrompt"`
	CreatedAt      string `json:"createdAt"`
}

func (h *AIHandler) CreateTask(c *gin.Context) {
	if h.cfg.DashScopeAPIKey == "" {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "AI service is not configured"})
		return
	}
	if !h.hasOSSConfig() {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "OSS is not configured"})
		return
	}

	var req createAITaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid AI request"})
		return
	}

	prompt := strings.TrimSpace(req.Prompt)
	negativePrompt := strings.TrimSpace(req.NegativePrompt)
	if prompt == "" || len([]rune(prompt)) > 500 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Prompt must be 1-500 characters"})
		return
	}

	spec, ok := aiModelSpecs[req.Model]
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Unknown AI model"})
		return
	}
	if spec.SupportsNegativePrompt && len([]rune(negativePrompt)) > 500 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Negative prompt must be within 500 characters"})
		return
	}
	if !spec.SupportsNegativePrompt {
		negativePrompt = ""
	}
	size, ok := aiSizeByRatio[req.Ratio]
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Unknown image ratio"})
		return
	}

	task := model.AITask{
		ID:             newAITaskID(),
		UserID:         middleware.CurrentUserID(c),
		Status:         aiStatusPending,
		Stage:          aiStageCallingModel,
		Message:        "AI task created",
		Model:          req.Model,
		DashScopeModel: spec.DashScopeName,
		Prompt:         prompt,
		NegativePrompt: negativePrompt,
		Style:          strings.TrimSpace(req.Style),
		Ratio:          req.Ratio,
		Width:          size.Width,
		Height:         size.Height,
	}
	if err := h.db.Create(&task).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create AI task"})
		return
	}

	go h.runTask(task.ID)
	c.JSON(http.StatusAccepted, h.taskResponse(task))
}

func (h *AIHandler) GetTask(c *gin.Context) {
	taskID := strings.TrimSpace(c.Param("taskId"))
	if taskID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Missing task id"})
		return
	}

	var task model.AITask
	err := h.db.Where("id = ? AND user_id = ?", taskID, middleware.CurrentUserID(c)).First(&task).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"message": "AI task not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to load AI task"})
		return
	}

	c.JSON(http.StatusOK, h.taskResponse(task))
}

func (h *AIHandler) runTask(taskID string) {
	ctx, cancel := context.WithTimeout(context.Background(), h.taskTimeout()+30*time.Second)
	defer cancel()

	var task model.AITask
	if err := h.db.First(&task, "id = ?", taskID).Error; err != nil {
		return
	}

	imageURL, err := h.generateImage(ctx, &task)
	if err != nil {
		h.failTask(taskID, err)
		return
	}

	h.updateTask(taskID, aiStatusRunning, aiStageUploadingOSS, "Uploading generated image to OSS", nil)
	asset, err := h.uploadGeneratedImage(ctx, &task, imageURL)
	if err != nil {
		h.failTask(taskID, err)
		return
	}

	assetJSON, err := json.Marshal(asset)
	if err != nil {
		h.failTask(taskID, err)
		return
	}

	_ = h.db.Model(&model.AITask{}).Where("id = ?", taskID).Updates(map[string]any{
		"status":        aiStatusSucceeded,
		"stage":         aiStageDone,
		"message":       "AI image generated",
		"asset_json":    string(assetJSON),
		"error_message": "",
	}).Error
}

func (h *AIHandler) generateImage(ctx context.Context, task *model.AITask) (string, error) {
	spec, ok := aiModelSpecs[task.Model]
	if !ok {
		return "", fmt.Errorf("unknown AI model")
	}

	h.updateTask(task.ID, aiStatusRunning, aiStageCallingModel, "Calling "+spec.Label, nil)
	if spec.Kind == "qwen" {
		return h.callQwen(ctx, task)
	}
	return h.callWanxiang(ctx, task)
}

func (h *AIHandler) callQwen(ctx context.Context, task *model.AITask) (string, error) {
	parameters := map[string]any{
		"size":      imageSize(task),
		"watermark": false,
	}
	if task.NegativePrompt != "" {
		parameters["negative_prompt"] = task.NegativePrompt
	}

	result, err := h.dashScopeJSON(ctx, http.MethodPost, "/services/aigc/multimodal-generation/generation", false, map[string]any{
		"model": task.DashScopeModel,
		"input": map[string]any{
			"messages": []map[string]any{
				{
					"role": "user",
					"content": []map[string]string{
						{"text": styledPrompt(task.Prompt, task.Style)},
					},
				},
			},
		},
		"parameters": parameters,
	})
	if err != nil {
		return "", err
	}

	imageURL := extractFirstImageURL(result)
	if imageURL == "" {
		return "", fmt.Errorf("DashScope response did not include an image URL")
	}
	return imageURL, nil
}

func (h *AIHandler) callWanxiang(ctx context.Context, task *model.AITask) (string, error) {
	result, err := h.dashScopeJSON(ctx, http.MethodPost, "/services/aigc/image-generation/generation", true, map[string]any{
		"model": task.DashScopeModel,
		"input": map[string]any{
			"messages": []map[string]any{
				{
					"role": "user",
					"content": []map[string]string{
						{"text": styledPrompt(task.Prompt, task.Style)},
					},
				},
			},
		},
		"parameters": map[string]any{
			"size":          imageSize(task),
			"n":             1,
			"watermark":     false,
			"thinking_mode": true,
		},
	})
	if err != nil {
		return "", err
	}

	dashTaskID := findStringByKey(result, "task_id")
	if dashTaskID == "" {
		return "", fmt.Errorf("DashScope response did not include a task id")
	}
	_ = h.db.Model(&model.AITask{}).Where("id = ?", task.ID).Update("dash_scope_task_id", dashTaskID).Error

	deadline := time.Now().Add(h.taskTimeout())
	for {
		if time.Now().After(deadline) {
			return "", fmt.Errorf("AI generation timed out")
		}

		h.updateTask(task.ID, aiStatusRunning, aiStagePollingModel, "Waiting for Tongyi Wanxiang result", nil)
		timer := time.NewTimer(h.pollInterval())
		select {
		case <-ctx.Done():
			timer.Stop()
			return "", ctx.Err()
		case <-timer.C:
		}

		pollResult, err := h.dashScopeJSON(ctx, http.MethodGet, "/tasks/"+url.PathEscape(dashTaskID), false, nil)
		if err != nil {
			return "", err
		}

		status := strings.ToUpper(findStringByKey(pollResult, "task_status"))
		if status == "" {
			status = strings.ToUpper(findStringByKey(pollResult, "status"))
		}

		switch status {
		case "SUCCEEDED", "SUCCESS", "DONE":
			imageURL := extractFirstImageURL(pollResult)
			if imageURL == "" {
				return "", fmt.Errorf("DashScope task succeeded without an image URL")
			}
			return imageURL, nil
		case "FAILED", "CANCELED", "UNKNOWN":
			message := findStringByKey(pollResult, "message")
			if message == "" {
				message = "DashScope task failed"
			}
			return "", errors.New(message)
		}
	}
}

func (h *AIHandler) dashScopeJSON(ctx context.Context, method string, apiPath string, async bool, body any) (map[string]any, error) {
	var reader io.Reader
	if body != nil {
		payload, err := json.Marshal(body)
		if err != nil {
			return nil, err
		}
		reader = bytes.NewReader(payload)
	}

	endpoint := strings.TrimRight(h.cfg.DashScopeBaseURL, "/") + apiPath
	req, err := http.NewRequestWithContext(ctx, method, endpoint, reader)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+h.cfg.DashScopeAPIKey)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if async {
		req.Header.Set("X-DashScope-Async", "enable")
	}

	resp, err := h.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	data, err := io.ReadAll(io.LimitReader(resp.Body, 4*1024*1024))
	if err != nil {
		return nil, err
	}

	var result map[string]any
	if len(data) > 0 {
		decoder := json.NewDecoder(bytes.NewReader(data))
		decoder.UseNumber()
		_ = decoder.Decode(&result)
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, errors.New(dashScopeErrorMessage(resp.StatusCode, result))
	}
	if result == nil {
		return nil, fmt.Errorf("DashScope returned an empty response")
	}
	return result, nil
}

func (h *AIHandler) uploadGeneratedImage(ctx context.Context, task *model.AITask, imageURL string) (*aiImageAsset, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, imageURL, nil)
	if err != nil {
		return nil, err
	}
	resp, err := h.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("failed to download generated image")
	}

	maxBytes := h.cfg.MaxUploadBytes
	if maxBytes < 20*1024*1024 {
		maxBytes = 20 * 1024 * 1024
	}
	data, err := io.ReadAll(io.LimitReader(resp.Body, maxBytes+1))
	if err != nil {
		return nil, err
	}
	if int64(len(data)) > maxBytes {
		return nil, fmt.Errorf("generated image is too large")
	}

	contentType := normalizeContentType(resp.Header.Get("Content-Type"), data)
	if !strings.HasPrefix(contentType, "image/") {
		return nil, fmt.Errorf("generated result is not an image")
	}

	width, height := task.Width, task.Height
	if cfg, _, err := image.DecodeConfig(bytes.NewReader(data)); err == nil {
		width = cfg.Width
		height = cfg.Height
	}

	objectKey := fmt.Sprintf("%s%d/ai/%d-%s%s", h.cfg.OSSUploadDir, task.UserID, time.Now().UnixMilli(), randomHex(4), extensionForContentType(contentType))
	client, err := oss.New(h.cfg.OSSEndpoint(), h.cfg.OSSAccessKeyID, h.cfg.OSSAccessKeySecret)
	if err != nil {
		return nil, err
	}
	bucket, err := client.Bucket(h.cfg.OSSBucket)
	if err != nil {
		return nil, err
	}
	if err := bucket.PutObject(objectKey, bytes.NewReader(data), oss.ContentType(contentType)); err != nil {
		return nil, err
	}

	signedURL, err := h.signOSSURL(objectKey)
	if err != nil {
		return nil, err
	}

	asset := &aiImageAsset{
		ID:             "asset_" + task.ID,
		Name:           assetName(task.Prompt),
		Source:         "ai",
		URL:            signedURL,
		ThumbnailURL:   signedURL,
		OSSKey:         objectKey,
		Width:          width,
		Height:         height,
		Size:           int64(len(data)),
		MimeType:       contentType,
		Prompt:         task.Prompt,
		Style:          task.Style,
		Ratio:          task.Ratio,
		Model:          task.Model,
		NegativePrompt: task.NegativePrompt,
		CreatedAt:      time.Now().Format(time.RFC3339),
	}
	if err := persistImageAsset(h.db, h.cfg, task.UserID, *asset); err != nil {
		return nil, err
	}
	return asset, nil
}

func (h *AIHandler) taskResponse(task model.AITask) aiTaskResponse {
	message := task.Message
	if task.Status == aiStatusFailed && task.ErrorMessage != "" {
		message = task.ErrorMessage
	}

	var asset *aiImageAsset
	if task.AssetJSON != "" {
		var parsed aiImageAsset
		if err := json.Unmarshal([]byte(task.AssetJSON), &parsed); err == nil {
			if parsed.OSSKey != "" {
				if signedURL, err := h.signOSSURL(parsed.OSSKey); err == nil {
					parsed.URL = signedURL
					parsed.ThumbnailURL = signedURL
				}
			}
			asset = &parsed
		}
	}

	return aiTaskResponse{
		TaskID:  task.ID,
		Status:  task.Status,
		Stage:   task.Stage,
		Message: message,
		Asset:   asset,
	}
}

func (h *AIHandler) failTask(taskID string, err error) {
	message := "AI image generation failed"
	if err != nil && strings.TrimSpace(err.Error()) != "" {
		message = err.Error()
	}
	_ = h.db.Model(&model.AITask{}).Where("id = ?", taskID).Updates(map[string]any{
		"status":        aiStatusFailed,
		"stage":         aiStageError,
		"message":       message,
		"error_message": message,
	}).Error
}

func (h *AIHandler) updateTask(taskID string, status string, stage string, message string, extra map[string]any) {
	updates := map[string]any{
		"status":  status,
		"stage":   stage,
		"message": message,
	}
	for key, value := range extra {
		updates[key] = value
	}
	_ = h.db.Model(&model.AITask{}).Where("id = ?", taskID).Updates(updates).Error
}

func (h *AIHandler) hasOSSConfig() bool {
	return h.cfg.OSSBucket != "" &&
		h.cfg.OSSRegion != "" &&
		h.cfg.OSSAccessKeyID != "" &&
		h.cfg.OSSAccessKeySecret != ""
}

func (h *AIHandler) signOSSURL(objectKey string) (string, error) {
	client, err := oss.New(h.cfg.OSSEndpoint(), h.cfg.OSSAccessKeyID, h.cfg.OSSAccessKeySecret)
	if err != nil {
		return "", err
	}
	bucket, err := client.Bucket(h.cfg.OSSBucket)
	if err != nil {
		return "", err
	}
	return bucket.SignURL(objectKey, oss.HTTPGet, int64(h.cfg.OSSPreviewExpire.Seconds()))
}

func (h *AIHandler) pollInterval() time.Duration {
	if h.cfg.AIPollInterval <= 0 {
		return 3 * time.Second
	}
	return h.cfg.AIPollInterval
}

func (h *AIHandler) taskTimeout() time.Duration {
	if h.cfg.AITaskTimeout <= 0 {
		return 180 * time.Second
	}
	return h.cfg.AITaskTimeout
}

func newAITaskID() string {
	return fmt.Sprintf("ai_%d_%s", time.Now().UnixMilli(), randomHex(4))
}

func imageSize(task *model.AITask) string {
	return fmt.Sprintf("%d*%d", task.Width, task.Height)
}

func styledPrompt(prompt string, style string) string {
	stylePrompts := map[string]string{
		"photo":        "photorealistic photography style",
		"illustration": "clean digital illustration style",
		"watercolor":   "watercolor painting style",
		"3d":           "high quality 3D render style",
		"pixel":        "pixel art style",
		"oil":          "oil painting style",
		"poster":       "commercial poster design style",
	}
	if styleText, ok := stylePrompts[style]; ok {
		return prompt + "\nStyle: " + styleText
	}
	return prompt
}

func dashScopeErrorMessage(statusCode int, result map[string]any) string {
	if result != nil {
		if message := findStringByKey(result, "message"); message != "" {
			return message
		}
		if code := findStringByKey(result, "code"); code != "" {
			return "DashScope request failed: " + code
		}
	}
	return fmt.Sprintf("DashScope request failed with status %d", statusCode)
}

func extractFirstImageURL(value any) string {
	switch typed := value.(type) {
	case map[string]any:
		for _, key := range []string{"url", "image", "image_url", "result_url", "orig_url"} {
			if found := stringFromAny(typed[key]); looksLikeImageURL(found) {
				return found
			}
		}
		for _, child := range typed {
			if found := extractFirstImageURL(child); found != "" {
				return found
			}
		}
	case []any:
		for _, child := range typed {
			if found := extractFirstImageURL(child); found != "" {
				return found
			}
		}
	case string:
		if looksLikeImageURL(typed) {
			return typed
		}
	}
	return ""
}

func looksLikeImageURL(value string) bool {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return false
	}
	parsed, err := url.Parse(trimmed)
	if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") {
		return false
	}
	lowerPath := strings.ToLower(parsed.Path)
	if strings.HasSuffix(lowerPath, ".png") ||
		strings.HasSuffix(lowerPath, ".jpg") ||
		strings.HasSuffix(lowerPath, ".jpeg") ||
		strings.HasSuffix(lowerPath, ".webp") ||
		strings.HasSuffix(lowerPath, ".gif") {
		return true
	}
	return strings.Contains(strings.ToLower(trimmed), "image")
}

func findStringByKey(value any, target string) string {
	switch typed := value.(type) {
	case map[string]any:
		for key, child := range typed {
			if strings.EqualFold(key, target) {
				if text := stringFromAny(child); text != "" {
					return text
				}
			}
			if found := findStringByKey(child, target); found != "" {
				return found
			}
		}
	case []any:
		for _, child := range typed {
			if found := findStringByKey(child, target); found != "" {
				return found
			}
		}
	}
	return ""
}

func stringFromAny(value any) string {
	switch typed := value.(type) {
	case string:
		return strings.TrimSpace(typed)
	case json.Number:
		return typed.String()
	default:
		return ""
	}
}

func normalizeContentType(header string, data []byte) string {
	contentType := strings.ToLower(strings.TrimSpace(strings.Split(header, ";")[0]))
	if contentType == "" || contentType == "application/octet-stream" {
		contentType = http.DetectContentType(data)
	}
	if contentType == "image/jpg" {
		return "image/jpeg"
	}
	return contentType
}

func extensionForContentType(contentType string) string {
	switch contentType {
	case "image/jpeg":
		return ".jpg"
	case "image/webp":
		return ".webp"
	case "image/gif":
		return ".gif"
	default:
		return ".png"
	}
}

func assetName(prompt string) string {
	runes := []rune(strings.TrimSpace(prompt))
	if len(runes) == 0 {
		return "AI image"
	}
	if len(runes) > 18 {
		runes = runes[:18]
	}
	return string(runes)
}
