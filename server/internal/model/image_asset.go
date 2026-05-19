package model

import (
	"time"

	"gorm.io/gorm"
)

type ImageAsset struct {
	ID             string `gorm:"primaryKey;size:80"`
	UserID         uint   `gorm:"index;not null"`
	Source         string `gorm:"index;size:16;not null"`
	Name           string `gorm:"size:160;not null"`
	OSSKey         string `gorm:"size:512;not null"`
	Width          int
	Height         int
	Size           int64
	MimeType       string `gorm:"size:80"`
	Prompt         string `gorm:"type:text"`
	Style          string `gorm:"size:32"`
	Ratio          string `gorm:"size:32"`
	AIModel        string `gorm:"size:32"`
	NegativePrompt string `gorm:"type:text"`
	CreatedAt      time.Time
	UpdatedAt      time.Time
	DeletedAt      gorm.DeletedAt `gorm:"index"`
}
