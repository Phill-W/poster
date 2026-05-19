import {
  createAiTaskApi,
  getAiTaskApi,
  type AiTaskResponse,
  type AiTaskStage,
} from "../../../api/ai.api";
import type { GenerateImageParams, ImageAsset } from "../types";

const DEFAULT_POLL_INTERVAL_MS = 3000;
const DEFAULT_TIMEOUT_MS = 180000;

export type AiImageProgress = {
  taskId?: string;
  stage?: AiTaskStage;
  message?: string;
};

export type CreateAiImageOptions = {
  pollIntervalMs?: number;
  timeoutMs?: number;
  onProgress?: (progress: AiImageProgress) => void;
};

export async function createAiImage(
  params: GenerateImageParams,
  options: CreateAiImageOptions = {},
): Promise<ImageAsset> {
  const prompt = params.prompt.trim();

  if (!prompt) {
    throw new Error("请输入图片描述");
  }

  const task = await createAiTaskApi({ ...params, prompt });
  options.onProgress?.(toProgress(task));

  if (task.status === "succeeded" && task.asset) {
    return task.asset;
  }
  if (task.status === "failed") {
    throw new Error(task.message || "生成图片失败，请重试");
  }

  const pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    await delay(pollIntervalMs);
    const current = await getAiTaskApi(task.taskId);
    options.onProgress?.(toProgress(current));

    if (current.status === "succeeded") {
      if (!current.asset) {
        throw new Error("生成完成但没有返回图片");
      }
      return current.asset;
    }

    if (current.status === "failed") {
      throw new Error(current.message || "生成图片失败，请重试");
    }
  }

  throw new Error("生成超时，请稍后重试");
}

function toProgress(task: AiTaskResponse): AiImageProgress {
  return {
    taskId: task.taskId,
    stage: task.stage,
    message: task.message,
  };
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
