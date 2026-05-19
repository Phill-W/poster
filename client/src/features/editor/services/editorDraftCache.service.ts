import {
  readStorageValue,
  removeStorageValue,
  writeStorageValue,
} from "../../../shared/utils/storage";
import type { EditorDraftSnapshot } from "../store/editor.store";

const LOCAL_EDITOR_DRAFT_KEY = "poster_editor_draft";

export function readLocalEditorDraft() {
  const value = readStorageValue(LOCAL_EDITOR_DRAFT_KEY);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as EditorDraftSnapshot;
  } catch {
    removeStorageValue(LOCAL_EDITOR_DRAFT_KEY);
    return null;
  }
}

export function writeLocalEditorDraft(draft: EditorDraftSnapshot) {
  try {
    writeStorageValue(LOCAL_EDITOR_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Local fallback is best-effort; the server draft remains the source of truth.
  }
}

export function clearLocalEditorDraft() {
  removeStorageValue(LOCAL_EDITOR_DRAFT_KEY);
}
