import { useEffect, useState } from "react";

import { listImageAssetsApi } from "../../api/assets.api";
import { getEditorDraftApi } from "../../api/draft.api";
import { signOssObjectApi } from "../../api/oss.api";
import EditorShell from "../../features/editor/components/layout/EditorShell";
import { readLocalEditorDraft } from "../../features/editor/services/editorDraftCache.service";
import {
  useEditorStore,
  type EditorDraftSnapshot,
} from "../../features/editor/store/editor.store";
import type { ImageAsset, ImageElement } from "../../features/editor/types";

async function refreshDraftImageUrls(
  draft: EditorDraftSnapshot,
  assets: { uploads: ImageAsset[]; aiGenerated: ImageAsset[] },
) {
  const signedAssetByKey = new Map<string, ImageAsset>();
  [...assets.uploads, ...assets.aiGenerated].forEach((asset) => {
    if (asset.ossKey) {
      signedAssetByKey.set(asset.ossKey, asset);
    }
  });

  const signCache = new Map<string, string>();
  const elements = await Promise.all(
    draft.elements.map(async (element) => {
      if (element.type !== "image" || !element.ossKey) {
        return element;
      }

      const asset = signedAssetByKey.get(element.ossKey);
      let signedUrl = asset?.url ?? signCache.get(element.ossKey);

      if (!signedUrl) {
        try {
          signedUrl = (await signOssObjectApi(element.ossKey)).url;
          signCache.set(element.ossKey, signedUrl);
        } catch {
          return element;
        }
      }

      return {
        ...element,
        src: signedUrl,
        thumbnailSrc: signedUrl,
      } satisfies ImageElement;
    }),
  );

  return {
    ...draft,
    elements,
  };
}

function pickLatestDraft(
  remoteDraft: EditorDraftSnapshot | null,
  localDraft: EditorDraftSnapshot | null,
) {
  if (!remoteDraft) {
    return localDraft;
  }
  if (!localDraft) {
    return remoteDraft;
  }

  const remoteTime = Date.parse(remoteDraft.updatedAt);
  const localTime = Date.parse(localDraft.updatedAt);

  return Number.isFinite(localTime) && localTime > remoteTime
    ? localDraft
    : remoteDraft;
}

function EditorPage() {
  const [isReady, setIsReady] = useState(false);
  const setImageAssets = useEditorStore((state) => state.setImageAssets);
  const hydrateDraft = useEditorStore((state) => state.hydrateDraft);
  const updateImagePanel = useEditorStore((state) => state.updateImagePanel);

  useEffect(() => {
    let cancelled = false;

    async function loadEditorData() {
      let assets: { uploads: ImageAsset[]; aiGenerated: ImageAsset[] } = {
        uploads: [],
        aiGenerated: [],
      };

      try {
        assets = await listImageAssetsApi();
        if (!cancelled) {
          setImageAssets(assets);
        }
      } catch {
        if (!cancelled) {
          updateImagePanel({
            uploadError: "加载云端图片素材失败，请刷新重试",
          });
        }
      }

      try {
        const response = await getEditorDraftApi();
        const draft = pickLatestDraft(response.draft, readLocalEditorDraft());

        if (draft && !cancelled) {
          hydrateDraft(await refreshDraftImageUrls(draft, assets));
        }
      } catch {
        const draft = readLocalEditorDraft();

        if (draft && !cancelled) {
          hydrateDraft(await refreshDraftImageUrls(draft, assets));
        }
      } finally {
        if (!cancelled) {
          setIsReady(true);
        }
      }
    }

    void loadEditorData();

    return () => {
      cancelled = true;
    };
  }, [hydrateDraft, setImageAssets, updateImagePanel]);

  if (!isReady) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#eef2f7] text-[15px] font-semibold text-[#526681]">
        正在加载编辑器...
      </div>
    );
  }

  return <EditorShell />;
}

export default EditorPage;
