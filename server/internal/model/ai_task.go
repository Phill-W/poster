package model

import "time"

type AITask struct {
	ID              string `gorm:"primaryKey;size:40"`
	UserID          uint   `gorm:"index;not null"`
	Status          string `gorm:"size:20;not null"`
	Stage           string `gorm:"size:32;not null"`
	Message         string `gorm:"size:255"`
	Model           string `gorm:"size:32;not null"`
	DashScopeModel  string `gorm:"size:64"`
	DashScopeTaskID string `gorm:"size:128"`
	Prompt          string `gorm:"type:text;not null"`
	NegativePrompt  string `gorm:"type:text"`
	Style           string `gorm:"size:32"`
	Ratio           string `gorm:"size:32"`
	Width           int
	Height          int
	AssetJSON       string `gorm:"type:text"`
	ErrorMessage    string `gorm:"type:text"`
	CreatedAt       time.Time
	UpdatedAt       time.Time
}
