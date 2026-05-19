package config

import (
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	Port               string
	DBPath             string
	JWTSecret          string
	TokenExpire        time.Duration
	OSSRegion          string
	OSSBucket          string
	OSSUploadDir       string
	OSSAccessKeyID     string
	OSSAccessKeySecret string
	OSSPolicyExpire    time.Duration
	OSSPreviewExpire   time.Duration
	MaxUploadBytes     int64
	DashScopeAPIKey    string
	DashScopeBaseURL   string
	AIPollInterval     time.Duration
	AITaskTimeout      time.Duration
}

func Load() Config {
	loadDotEnv(".env")

	return Config{
		Port:               env("PORT", "8080"),
		DBPath:             env("DB_PATH", "./data/poster.db"),
		JWTSecret:          env("JWT_SECRET", "poster-dev-secret"),
		TokenExpire:        time.Duration(envInt("JWT_EXPIRE_HOURS", 24*7)) * time.Hour,
		OSSRegion:          env("OSS_REGION", "cn-beijing"),
		OSSBucket:          env("OSS_BUCKET", "image-gen1"),
		OSSUploadDir:       normalizeDir(env("OSS_UPLOAD_DIR", "uploads/")),
		OSSAccessKeyID:     env("OSS_ACCESS_KEY_ID", ""),
		OSSAccessKeySecret: env("OSS_ACCESS_KEY_SECRET", ""),
		OSSPolicyExpire:    time.Duration(envInt("OSS_POLICY_EXPIRE_MINUTES", 10)) * time.Minute,
		OSSPreviewExpire:   time.Duration(envInt("OSS_PREVIEW_EXPIRE_MINUTES", 30)) * time.Minute,
		MaxUploadBytes:     int64(envInt("MAX_UPLOAD_MB", 10)) * 1024 * 1024,
		DashScopeAPIKey:    env("DASHSCOPE_API_KEY", ""),
		DashScopeBaseURL:   env("DASHSCOPE_BASE_URL", "https://dashscope.aliyuncs.com/api/v1"),
		AIPollInterval:     time.Duration(envInt("AI_POLL_INTERVAL_SECONDS", 3)) * time.Second,
		AITaskTimeout:      time.Duration(envInt("AI_TASK_TIMEOUT_SECONDS", 180)) * time.Second,
	}
}

func loadDotEnv(path string) {
	content, err := os.ReadFile(path)
	if err != nil {
		return
	}

	lines := strings.Split(string(content), "\n")
	for _, line := range lines {
		trimmed := strings.TrimSpace(line)
		if trimmed == "" || strings.HasPrefix(trimmed, "#") {
			continue
		}

		key, value, ok := strings.Cut(trimmed, "=")
		if !ok {
			continue
		}

		key = strings.TrimSpace(key)
		value = strings.Trim(strings.TrimSpace(value), `"'`)
		if key == "" || os.Getenv(key) != "" {
			continue
		}
		_ = os.Setenv(key, value)
	}
}

func (c Config) OSSEndpoint() string {
	return "https://oss-" + c.OSSRegion + ".aliyuncs.com"
}

func (c Config) OSSHost() string {
	return "https://" + c.OSSBucket + ".oss-" + c.OSSRegion + ".aliyuncs.com"
}

func env(key string, fallback string) string {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}
	return value
}

func envInt(key string, fallback int) int {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}
	parsed, err := strconv.Atoi(value)
	if err != nil {
		return fallback
	}
	return parsed
}

func normalizeDir(value string) string {
	trimmed := strings.Trim(strings.ReplaceAll(value, "\\", "/"), "/")
	if trimmed == "" {
		return "uploads/"
	}
	return trimmed + "/"
}
