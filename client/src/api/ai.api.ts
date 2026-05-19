import type { GenerateImageParams, ImageAsset } from "../features/editor/types";
import { request } from "./http";

export type AiTaskStatus = "pending" | "running" | "succeeded" | "failed";

export type AiTaskStage =
  | "calling_model"
  | "polling_model"
  | "uploading_oss"
  | "done"
  | "error";

export type CreateAiTaskPayload = GenerateImageParams;

export type AiTaskResponse = {
  taskId: string;
  status: AiTaskStatus;
  stage: AiTaskStage;
  message: string;
  asset?: ImageAsset;
};

export function createAiTaskApi(payload: CreateAiTaskPayload) {
  return request<AiTaskResponse>("/api/ai/tasks", {
    method: "POST",
    body: payload,
  });
}

export function getAiTaskApi(taskId: string) {
  return request<AiTaskResponse>(`/api/ai/tasks/${encodeURIComponent(taskId)}`);
}
