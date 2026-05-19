package model

import "time"

type EditorDraft struct {
	UserID    uint   `gorm:"primaryKey"`
	DraftJSON string `gorm:"type:text;not null"`
	CreatedAt time.Time
	UpdatedAt time.Time
}
