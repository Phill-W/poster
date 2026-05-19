import type { ImageAsset } from "../types";
import { saveImageAssetApi } from "../../../api/assets.api";
import { createOssPolicyApi } from "../../../api/oss.api";
import { createElementId } from "../utils/id";
import { loadImage } from "./imageLoader.service";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export async function uploadImageToOss(file: File): Promise<ImageAsset> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("请选择 jpg、png、webp 或 gif 图片");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("图片不能超过 10MB");
  }

  const policy = await createOssPolicyApi(file);
  const formData = new FormData();

  Object.entries(policy.fields).forEach(([key, value]) => {
    formData.append(key, value);
  });
  formData.append("file", file);

  const response = await fetch(policy.host, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("图片上传到 OSS 失败，请检查 OSS 配置");
  }

  const image = await loadImage(policy.url);

  const asset: ImageAsset = {
    id: createElementId("asset_upload"),
    name: file.name,
    source: "upload",
    url: policy.url,
    thumbnailUrl: policy.url,
    ossKey: policy.key,
    width: image.naturalWidth || image.width,
    height: image.naturalHeight || image.height,
    size: file.size,
    mimeType: file.type,
    createdAt: new Date().toISOString(),
  };
  return saveImageAssetApi(asset);
}
