import type { EditorDraftSnapshot } from "../features/editor/store/editor.store";
import { request } from "./http";

export type EditorDraftResponse = {
  draft: EditorDraftSnapshot | null;
  updatedAt?: string;
};

export function getEditorDraftApi() {
  return request<EditorDraftResponse>("/api/editor/draft");
}

export function saveEditorDraftApi(draft: EditorDraftSnapshot) {
  return request<EditorDraftResponse>("/api/editor/draft", {
    method: "PUT",
    body: { draft },
  });
}

export function deleteEditorDraftApi() {
  return request<{ deleted: number }>("/api/editor/draft", {
    method: "DELETE",
  });
}
