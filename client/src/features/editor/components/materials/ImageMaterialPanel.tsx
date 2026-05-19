import { useRef, useState } from "react";

import type { GenerateImageParams, ImageAsset } from "../../types";
import {
  clearImageAssetsApi,
  type PersistedImageSource,
} from "../../../../api/assets.api";
import {
  createAiImage,
  type AiImageProgress,
} from "../../services/aiImage.service";
import { uploadImageToOss } from "../../services/ossUpload.service";
import { useEditorStore } from "../../store/editor.store";

const imageStyles = [
  { label: "不限", value: "none" },
  { label: "摄影", value: "photo" },
  { label: "插画", value: "illustration" },
  { label: "水彩", value: "watercolor" },
  { label: "3D", value: "3d" },
  { label: "像素", value: "pixel" },
  { label: "油画", value: "oil" },
  { label: "海报", value: "poster" },
];

const imageRatios = [
  { label: "1:1", value: "1:1", width: 1024, height: 1024 },
  { label: "4:3", value: "4:3", width: 1024, height: 768 },
  { label: "3:4", value: "3:4", width: 768, height: 1024 },
  { label: "16:9", value: "16:9", width: 1280, height: 720 },
  { label: "9:16", value: "9:16", width: 720, height: 1280 },
  { label: "2K 方形", value: "2k-square", width: 2048, height: 2048 },
];

const aiModels = [
  { label: "千问 Pro（推荐）", value: "qwen-pro", supportsNegativePrompt: true },
  { label: "通义万相", value: "wanxiang", supportsNegativePrompt: false },
];

const aiStageLabels: Record<string, string> = {
  calling_model: "正在调用模型",
  polling_model: "正在渲染图片",
  uploading_oss: "正在转存到 OSS",
  done: "生成完成",
  error: "生成失败",
};

function getModelLabel(value: string) {
  return aiModels.find((model) => model.value === value)?.label ?? "AI 模型";
}

function getModelConfig(value: string) {
  return aiModels.find((model) => model.value === value) ?? aiModels[0];
}

function getProgressText(progress: AiImageProgress, modelLabel: string) {
  if (progress.stage === "calling_model") {
    return `正在调用 ${modelLabel}`;
  }

  if (progress.stage === "polling_model") {
    return "图片正在生成中";
  }

  if (progress.stage === "uploading_oss") {
    return "正在保存生成结果";
  }

  return progress.message || "正在生成图片";
}

function AiGenerationStatus({
  modelLabel,
  stage,
  statusText,
}: {
  modelLabel: string;
  stage: string | null;
  statusText: string | null;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[9px] border border-[#b9ddff] bg-[#f6fbff] px-3 py-3">
      <div className="ai-particle-field" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, index) => (
          <span key={index} className="ai-particle" />
        ))}
      </div>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-[#0f172a]">
          {statusText || "正在生成图片"}
        </p>
        <p className="mt-1 truncate text-[12px] text-[#64748b]">
          {modelLabel} · {stage ? aiStageLabels[stage] ?? stage : "准备中"}
        </p>
      </div>
    </div>
  );
}

type ImageAssetGridProps = {
  title: string;
  actionLabel?: string;
  assets: ImageAsset[];
  emptyText: string;
  isClearing?: boolean;
  onClear?: () => void;
  onSelect: (asset: ImageAsset) => void;
};

function ImageAssetGrid({
  title,
  actionLabel,
  assets,
  emptyText,
  isClearing = false,
  onClear,
  onSelect,
}: ImageAssetGridProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-[#111827]">
          {title}（{assets.length}）
        </h3>
        {onClear && assets.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            disabled={isClearing}
            className="text-[13px] font-medium text-[#1677ff] hover:text-[#0f68e8] disabled:cursor-not-allowed disabled:text-[#9aa7b8]"
          >
            {isClearing ? "清空中" : "清空"}
          </button>
        ) : null}
      </div>

      {assets.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {assets.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => onSelect(asset)}
              className="group min-w-0 rounded-[8px] border border-transparent bg-[#f4f6f9] p-2 text-left transition hover:border-[#8cc8ff] hover:bg-[#f8fbff] focus-visible:border-[#1677ff] focus-visible:outline-none"
              title={actionLabel ? `${actionLabel}${asset.name}` : asset.name}
            >
              <span className="block aspect-square overflow-hidden rounded-[6px] bg-white">
                <img
                  src={asset.thumbnailUrl}
                  alt={asset.name}
                  className="h-full w-full object-cover transition group-hover:scale-[1.03]"
                  draggable={false}
                />
              </span>
              <span className="mt-2 block truncate text-center text-[13px] text-[#334155]">
                {asset.name}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-[8px] border border-dashed border-[#d8dee9] bg-[#f8fafc] px-3 py-5 text-center text-[13px] text-[#8a97a8]">
          {emptyText}
        </div>
      )}
    </section>
  );
}

function ImageMaterialPanel() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [clearingSource, setClearingSource] =
    useState<PersistedImageSource | null>(null);
  const imagePanel = useEditorStore((state) => state.imagePanel);
  const imageAssets = useEditorStore((state) => state.imageAssets);
  const setImagePanelMode = useEditorStore((state) => state.setImagePanelMode);
  const updateImagePanel = useEditorStore((state) => state.updateImagePanel);
  const addUploadedImageAsset = useEditorStore(
    (state) => state.addUploadedImageAsset,
  );
  const addAiImageAsset = useEditorStore((state) => state.addAiImageAsset);
  const clearUploadedImages = useEditorStore(
    (state) => state.clearUploadedImages,
  );
  const clearAiGeneratedImages = useEditorStore(
    (state) => state.clearAiGeneratedImages,
  );
  const addImageElement = useEditorStore((state) => state.addImageElement);
  const activeRatio =
    imageRatios.find((ratio) => ratio.value === imagePanel.aiRatio) ??
    imageRatios[0];
  const activeModel = getModelConfig(imagePanel.aiModel);

  const uploadFiles = async (files: FileList | File[]) => {
    const imageFiles = Array.from(files);

    if (imageFiles.length === 0) {
      return;
    }

    setIsUploading(true);
    updateImagePanel({ uploadError: null });

    try {
      for (const file of imageFiles) {
        const asset = await uploadImageToOss(file);
        addUploadedImageAsset(asset);
      }
    } catch (error) {
      updateImagePanel({
        uploadError:
          error instanceof Error ? error.message : "图片上传失败，请重试",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const clearAssets = async (source: PersistedImageSource) => {
    setClearingSource(source);
    updateImagePanel({ uploadError: null, aiError: null });

    try {
      await clearImageAssetsApi(source);
      if (source === "ai") {
        clearAiGeneratedImages();
      } else {
        clearUploadedImages();
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "清空图片素材失败，请重试";
      if (source === "ai") {
        updateImagePanel({ aiError: message });
      } else {
        updateImagePanel({ uploadError: message });
      }
    } finally {
      setClearingSource(null);
    }
  };

  const generateImage = async () => {
    const prompt = imagePanel.aiPrompt.trim();

    if (!prompt) {
      updateImagePanel({ aiError: "请输入图片描述" });
      return;
    }

    const params: GenerateImageParams = {
      prompt,
      style: imagePanel.aiStyle,
      ratio: activeRatio.value,
      width: activeRatio.width,
      height: activeRatio.height,
      model: imagePanel.aiModel,
    };
    if (activeModel.supportsNegativePrompt) {
      params.negativePrompt = imagePanel.negativePrompt;
    }

    const modelLabel = activeModel.label;

    updateImagePanel({
      aiError: null,
      isGenerating: true,
      aiTaskId: null,
      aiStage: "calling_model",
      aiStatusText: `正在提交 ${modelLabel} 任务`,
    });

    try {
      const asset = await createAiImage(params, {
        onProgress: (progress) =>
          updateImagePanel({
            aiTaskId: progress.taskId ?? null,
            aiStage: progress.stage ?? null,
            aiStatusText: getProgressText(progress, modelLabel),
          }),
      });
      addAiImageAsset(asset);
      updateImagePanel({
        aiStage: "done",
        aiStatusText: "生成完成，已加入 AI 生成列表",
      });
    } catch (error) {
      updateImagePanel({
        aiError: error instanceof Error ? error.message : "生成图片失败，请重试",
        aiStage: "error",
        aiStatusText: null,
      });
    } finally {
      updateImagePanel({ isGenerating: false, aiTaskId: null });
    }
  };

  return (
    <section className="min-h-0 overflow-y-auto bg-white px-4 py-4">
      <div className="mb-4 grid grid-cols-2 rounded-[8px] bg-[#eef2f7] p-1">
        {(["upload", "ai"] as const).map((mode) => {
          const active = imagePanel.mode === mode;

          return (
            <button
              key={mode}
              type="button"
              onClick={() => setImagePanelMode(mode)}
              className={`h-9 rounded-[7px] text-[15px] font-semibold transition ${
                active
                  ? "bg-white text-[#1677ff] shadow-sm"
                  : "text-[#64748b] hover:text-[#1677ff]"
              }`}
            >
              {mode === "upload" ? "上传" : "AI 生图"}
            </button>
          );
        })}
      </div>

      {imagePanel.mode === "upload" ? (
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={(event) => {
              if (event.target.files) {
                void uploadFiles(event.target.files);
              }

              event.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              void uploadFiles(event.dataTransfer.files);
            }}
            className="flex min-h-[132px] w-full flex-col items-center justify-center rounded-[10px] border border-dashed border-[#9dccff] bg-[#f8fbff] px-4 text-center transition hover:border-[#1677ff] hover:bg-[#eef6ff]"
          >
            <i
              aria-hidden="true"
              className="iconfont icon-upload !text-[30px] leading-none text-[#1677ff]"
            />
            <span className="mt-3 text-[15px] font-semibold text-[#111827]">
              {isUploading ? "上传中..." : "选择或拖拽图片"}
            </span>
            <span className="mt-1 text-[12px] text-[#64748b]">
              JPG / PNG / WEBP / GIF，最大 10MB
            </span>
          </button>
          {imagePanel.uploadError ? (
            <p className="text-[13px] text-[#ef4444]">
              {imagePanel.uploadError}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <textarea
              value={imagePanel.aiPrompt}
              maxLength={500}
              onChange={(event) =>
                updateImagePanel({ aiPrompt: event.target.value, aiError: null })
              }
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                  event.preventDefault();
                  void generateImage();
                }
              }}
              placeholder="一只橘猫坐在窗台晒太阳，背景是蓝天白云"
              className="h-[108px] w-full resize-none rounded-[9px] border border-[#dfe4ec] bg-white px-3 py-3 pr-4 text-[14px] leading-6 text-[#111827] outline-none transition placeholder:text-[#a3adbc] focus:border-[#1677ff] focus:ring-2 focus:ring-[#1677ff]/15"
            />
            <span className="absolute bottom-2 right-3 rounded bg-[#f1f5f9] px-2 py-1 text-[11px] font-medium text-[#64748b]">
              Ctrl + Enter
            </span>
          </div>

          <div>
            <h3 className="mb-2 text-[14px] font-semibold text-[#111827]">
              风格
            </h3>
            <div className="flex flex-wrap gap-2">
              {imageStyles.map((style) => (
                <button
                  key={style.value}
                  type="button"
                  onClick={() => updateImagePanel({ aiStyle: style.value })}
                  className={`h-8 rounded-full px-3 text-[13px] font-medium transition ${
                    imagePanel.aiStyle === style.value
                      ? "bg-[#1677ff] text-white"
                      : "bg-[#f1f5f9] text-[#475569] hover:bg-[#e6f2ff] hover:text-[#1677ff]"
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-[14px] font-semibold text-[#111827]">
              尺寸
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {imageRatios.map((ratio) => (
                <button
                  key={ratio.value}
                  type="button"
                  onClick={() => updateImagePanel({ aiRatio: ratio.value })}
                  className={`h-8 rounded-[7px] border text-[13px] font-semibold transition ${
                    imagePanel.aiRatio === ratio.value
                      ? "border-[#1677ff] bg-[#eef6ff] text-[#1677ff]"
                      : "border-[#dfe4ec] bg-white text-[#475569] hover:border-[#9dccff]"
                  }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[9px] border border-[#edf0f5] bg-[#fbfdff]">
            <button
              type="button"
              onClick={() =>
                updateImagePanel({ advancedOpen: !imagePanel.advancedOpen })
              }
              className="flex h-10 w-full items-center justify-between px-3 text-[14px] font-semibold text-[#111827]"
            >
              <span>高级选项</span>
              <i
                aria-hidden="true"
                className={`iconfont icon-chevron-down !text-[14px] transition ${
                  imagePanel.advancedOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {imagePanel.advancedOpen ? (
              <div className="space-y-3 border-t border-[#edf0f5] p-3">
                <label className="block">
                  <span className="mb-1 block text-[13px] text-[#64748b]">
                    模型
                  </span>
                  <select
                    value={imagePanel.aiModel}
                    onChange={(event) =>
                      updateImagePanel({ aiModel: event.target.value })
                    }
                    className="h-9 w-full rounded-[7px] border border-[#dfe4ec] bg-white px-3 text-[14px] outline-none focus:border-[#1677ff]"
                  >
                    {aiModels.map((model) => (
                      <option key={model.value} value={model.value}>
                        {model.label}
                      </option>
                    ))}
                  </select>
                </label>
                {activeModel.supportsNegativePrompt ? (
                  <label className="block">
                    <span className="mb-1 block text-[13px] text-[#64748b]">
                      反向提示
                    </span>
                    <input
                      value={imagePanel.negativePrompt}
                      onChange={(event) =>
                        updateImagePanel({ negativePrompt: event.target.value })
                      }
                      placeholder="不希望出现的内容"
                      className="h-9 w-full rounded-[7px] border border-[#dfe4ec] bg-white px-3 text-[14px] outline-none focus:border-[#1677ff]"
                    />
                  </label>
                ) : null}
              </div>
            ) : null}
          </div>

          {imagePanel.aiError ? (
            <p className="text-[13px] text-[#ef4444]">{imagePanel.aiError}</p>
          ) : null}
          {imagePanel.isGenerating ? (
            <AiGenerationStatus
              modelLabel={getModelLabel(imagePanel.aiModel)}
              stage={imagePanel.aiStage}
              statusText={imagePanel.aiStatusText}
            />
          ) : null}
          <button
            type="button"
            disabled={imagePanel.isGenerating}
            onClick={() => void generateImage()}
            className="h-10 w-full rounded-[8px] bg-[#1677ff] text-[15px] font-bold text-white shadow-[0_8px_18px_rgba(22,119,255,0.24)] transition hover:bg-[#0f68e8] disabled:cursor-not-allowed disabled:bg-[#9dccff]"
          >
            {imagePanel.isGenerating ? "生成中..." : "生成图片"}
          </button>
        </div>
      )}

      <div className="mt-5 space-y-5">
        <ImageAssetGrid
          title="AI 生成"
          assets={imageAssets.aiGenerated}
          emptyText="暂无 AI 图片"
          actionLabel="插入"
          isClearing={clearingSource === "ai"}
          onClear={() => void clearAssets("ai")}
          onSelect={addImageElement}
        />
        <ImageAssetGrid
          title="我的上传"
          assets={imageAssets.uploads}
          emptyText="暂无上传图片"
          actionLabel="插入"
          isClearing={clearingSource === "upload"}
          onClear={() => void clearAssets("upload")}
          onSelect={addImageElement}
        />
        <ImageAssetGrid
          title="素材图库"
          assets={imageAssets.presets}
          emptyText="暂无预设图片"
          actionLabel="插入"
          onSelect={addImageElement}
        />
      </div>
    </section>
  );
}

export default ImageMaterialPanel;
