import { request } from "./http";

export type OssPolicyResponse = {
  host: string;
  key: string;
  url: string;
  expireAt: string;
  fields: Record<string, string>;
};

export async function createOssPolicyApi(
  file: File,
): Promise<OssPolicyResponse> {
  return request<OssPolicyResponse>("/api/oss/policy", {
    method: "POST",
    body: {
      filename: file.name,
      mimeType: file.type,
      size: file.size,
    },
  });
}

export async function signOssObjectApi(key: string): Promise<{ url: string }> {
  return request<{ url: string }>(
    `/api/oss/sign?key=${encodeURIComponent(key)}`,
  );
}
