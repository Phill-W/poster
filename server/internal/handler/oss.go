package handler

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"hash"
	"io"
	"net/http"
	"path"
	"regexp"
	"strings"
	"time"

	"github.com/aliyun/aliyun-oss-go-sdk/oss"
	"github.com/gin-gonic/gin"

	"poster-server/internal/config"
	"poster-server/internal/middleware"
)

var allowedImageTypes = map[string]bool{
	"image/jpeg": true,
	"image/png":  true,
	"image/webp": true,
	"image/gif":  true,
}

type OSSHandler struct {
	cfg config.Config
}

func NewOSSHandler(cfg config.Config) *OSSHandler {
	return &OSSHandler{cfg: cfg}
}

type ossPolicyRequest struct {
	Filename string `json:"filename" binding:"required"`
	MimeType string `json:"mimeType" binding:"required"`
	Size     int64  `json:"size" binding:"required,min=1"`
}

type ossPolicyResponse struct {
	Host     string            `json:"host"`
	Key      string            `json:"key"`
	URL      string            `json:"url"`
	ExpireAt string            `json:"expireAt"`
	Fields   map[string]string `json:"fields"`
}

type ossSignResponse struct {
	URL string `json:"url"`
}

func (h *OSSHandler) CreatePolicy(c *gin.Context) {
	if !h.hasOSSConfig() {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "OSS 配置不完整"})
		return
	}

	var req ossPolicyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "图片参数不正确"})
		return
	}
	if !allowedImageTypes[req.MimeType] {
		c.JSON(http.StatusBadRequest, gin.H{"message": "请选择 jpg、png、webp 或 gif 图片"})
		return
	}
	if req.Size > h.cfg.MaxUploadBytes {
		c.JSON(http.StatusBadRequest, gin.H{"message": "图片不能超过 10MB"})
		return
	}

	userID := middleware.CurrentUserID(c)
	objectKey := h.objectKey(userID, req.Filename)
	expireAt := time.Now().UTC().Add(h.cfg.OSSPolicyExpire)
	fields, err := h.postFields(objectKey, req.MimeType, expireAt)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "生成上传签名失败"})
		return
	}

	signedURL, err := h.signURL(objectKey)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "生成预览地址失败"})
		return
	}

	c.JSON(http.StatusOK, ossPolicyResponse{
		Host:     h.cfg.OSSHost(),
		Key:      objectKey,
		URL:      signedURL,
		ExpireAt: expireAt.Format(time.RFC3339),
		Fields:   fields,
	})
}

func (h *OSSHandler) Sign(c *gin.Context) {
	if !h.hasOSSConfig() {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "OSS 配置不完整"})
		return
	}

	objectKey := strings.TrimSpace(c.Query("key"))
	userPrefix := fmt.Sprintf("%s%d/", h.cfg.OSSUploadDir, middleware.CurrentUserID(c))
	if objectKey == "" || !strings.HasPrefix(objectKey, userPrefix) {
		c.JSON(http.StatusForbidden, gin.H{"message": "没有权限访问该图片"})
		return
	}

	signedURL, err := h.signURL(objectKey)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "生成预览地址失败"})
		return
	}
	c.JSON(http.StatusOK, ossSignResponse{URL: signedURL})
}

func (h *OSSHandler) hasOSSConfig() bool {
	return h.cfg.OSSBucket != "" &&
		h.cfg.OSSRegion != "" &&
		h.cfg.OSSAccessKeyID != "" &&
		h.cfg.OSSAccessKeySecret != ""
}

func (h *OSSHandler) objectKey(userID uint, filename string) string {
	ext := strings.ToLower(path.Ext(filename))
	base := sanitizeFilename(strings.TrimSuffix(path.Base(filename), ext))
	if base == "" {
		base = "image"
	}
	return fmt.Sprintf("%s%d/%d-%s-%s%s", h.cfg.OSSUploadDir, userID, time.Now().UnixMilli(), randomHex(4), base, ext)
}

func sanitizeFilename(filename string) string {
	re := regexp.MustCompile(`[^a-zA-Z0-9._-]+`)
	cleaned := strings.Trim(re.ReplaceAllString(filename, "-"), ".-_")
	if len(cleaned) > 60 {
		return cleaned[:60]
	}
	return cleaned
}

func randomHex(size int) string {
	buf := make([]byte, size)
	if _, err := rand.Read(buf); err != nil {
		return "rand"
	}
	return hex.EncodeToString(buf)
}

func (h *OSSHandler) postFields(objectKey string, mimeType string, expireAt time.Time) (map[string]string, error) {
	utcTime := time.Now().UTC()
	date := utcTime.Format("20060102")
	ossDate := utcTime.Format("20060102T150405Z")
	credential := fmt.Sprintf("%s/%s/%s/oss/aliyun_v4_request", h.cfg.OSSAccessKeyID, date, h.cfg.OSSRegion)

	policyMap := map[string]any{
		"expiration": expireAt.Format("2006-01-02T15:04:05.000Z"),
		"conditions": []any{
			map[string]string{"bucket": h.cfg.OSSBucket},
			map[string]string{"x-oss-signature-version": "OSS4-HMAC-SHA256"},
			map[string]string{"x-oss-credential": credential},
			map[string]string{"x-oss-date": ossDate},
			map[string]string{"success_action_status": "200"},
			[]any{"content-length-range", 1, h.cfg.MaxUploadBytes},
			[]any{"starts-with", "$key", path.Dir(objectKey) + "/"},
			[]any{"in", "$content-type", []string{"image/jpeg", "image/png", "image/webp", "image/gif"}},
		},
	}
	policyJSON, err := json.Marshal(policyMap)
	if err != nil {
		return nil, err
	}

	encodedPolicy := base64.StdEncoding.EncodeToString(policyJSON)
	signature := h.signPolicy(encodedPolicy, date)

	return map[string]string{
		"key":                     objectKey,
		"policy":                  encodedPolicy,
		"x-oss-signature-version": "OSS4-HMAC-SHA256",
		"x-oss-credential":        credential,
		"x-oss-date":              ossDate,
		"x-oss-signature":         signature,
		"success_action_status":   "200",
		"content-type":            mimeType,
	}, nil
}

func (h *OSSHandler) signPolicy(encodedPolicy string, date string) string {
	hmacHash := func() hash.Hash { return sha256.New() }
	signingKey := "aliyun_v4" + h.cfg.OSSAccessKeySecret

	h1 := hmac.New(hmacHash, []byte(signingKey))
	io.WriteString(h1, date)
	h2 := hmac.New(hmacHash, h1.Sum(nil))
	io.WriteString(h2, h.cfg.OSSRegion)
	h3 := hmac.New(hmacHash, h2.Sum(nil))
	io.WriteString(h3, "oss")
	h4 := hmac.New(hmacHash, h3.Sum(nil))
	io.WriteString(h4, "aliyun_v4_request")
	h5 := hmac.New(hmacHash, h4.Sum(nil))
	io.WriteString(h5, encodedPolicy)

	return hex.EncodeToString(h5.Sum(nil))
}

func (h *OSSHandler) signURL(objectKey string) (string, error) {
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
