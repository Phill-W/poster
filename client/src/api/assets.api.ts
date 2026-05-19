import type { ImageAsset } from "../features/editor/types";
import { request } from "./http";

export type ImageAssetsResponse = {
  uploads: ImageAsset[];
  aiGenerated: ImageAsset[];
};

export type PersistedImageSource = "upload" | "ai";

export function listImageAssetsApi() {
  return request<ImageAssetsResponse>("/api/assets/images");
}

export function saveImageAssetApi(asset: ImageAsset) {
  return request<ImageAsset>("/api/assets/images", {
    method: "POST",
    body: {
      id: asset.id,
      name: asset.name,
      source: asset.source,
      ossKey: asset.ossKey,
      width: asset.width,
      height: asset.height,
      size: asset.size,
      mimeType: asset.mimeType,
      prompt: asset.prompt,
      style: asset.style,
      ratio: asset.ratio,
      model: asset.model,
      negativePrompt: asset.negativePrompt,
      createdAt: asset.createdAt,
    },
  });
}

export function clearImageAssetsApi(source: PersistedImageSource) {
  return request<{ deleted: number }>(
    `/api/assets/images?source=${encodeURIComponent(source)}`,
    {
      method: "DELETE",
    },
  );
}
