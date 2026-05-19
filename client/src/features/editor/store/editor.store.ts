import { create } from "zustand";

import type {
  BackgroundMode,
  CanvasConfig,
  EditorElement,
  EditorTool,
  ImageAsset,
  ImageElement,
  ImageFilterName,
  ImagePanelMode,
  MaterialTab,
  ShapeCategory,
  ShapeElement,
  TextElement,
} from "../types";
import { getShapeAssetById } from "../constants/shapeLibrary";
import { PRESET_IMAGES } from "../constants/presetImages";
import { normalizeHexColor } from "../../../shared/utils/color";
import { createElementId } from "../utils/id";
import { getNextZIndex } from "../utils/layer";
import { withMeasuredTextHeight } from "../utils/textMetrics";

type TextElementPatch = Partial<Omit<TextElement, "id" | "type">>;
type ShapeElementPatch = Partial<Omit<ShapeElement, "id" | "type">>;
type ImageElementPatch = Partial<Omit<ImageElement, "id" | "type">>;
type ElementTransformPatch = Partial<{
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  autoHeight: boolean;
}>;
type ElementAlignMode = "left" | "center" | "right" | "top" | "bottom" | "middle";
type ElementLayerMode = "forward" | "backward" | "front" | "back";

export type SmartGuide = {
  orientation: "horizontal" | "vertical";
  position: number;
};

export type ViewportState = {
  scrollLeft: number;
  scrollTop: number;
};

type EditorUIState = {
  isAspectRatioLocked: boolean;
  aspectRatio: number;
  zoom: number;
};

type ImagePanelState = {
  mode: ImagePanelMode;
  aiPrompt: string;
  aiStyle: string;
  aiRatio: string;
  aiModel: string;
  negativePrompt: string;
  advancedOpen: boolean;
  uploadError: string | null;
  aiError: string | null;
  isGenerating: boolean;
  aiTaskId: string | null;
  aiStage: string | null;
  aiStatusText: string | null;
};

type ImageAssetsState = {
  presets: ImageAsset[];
  uploads: ImageAsset[];
  aiGenerated: ImageAsset[];
};

type DraftImagePanelState = Pick<
  ImagePanelState,
  | "mode"
  | "aiPrompt"
  | "aiStyle"
  | "aiRatio"
  | "aiModel"
  | "negativePrompt"
  | "advancedOpen"
>;

export type EditorDraftSnapshot = {
  version: 1;
  canvas: CanvasConfig;
  elements: EditorElement[];
  selectedId: string | null;
  ui: Pick<EditorUIState, "isAspectRatioLocked" | "aspectRatio" | "zoom">;
  activeMaterialTab: MaterialTab;
  activeShapeCategory: ShapeCategory;
  imagePanel: DraftImagePanelState;
  viewport: ViewportState;
  updatedAt: string;
};

type EditorHistoryState = {
  past: EditorDraftSnapshot[];
  future: EditorDraftSnapshot[];
  interactionBefore: EditorDraftSnapshot | null;
  isApplying: boolean;
};

type EditorState = {
  activeMaterialTab: MaterialTab;
  tool: EditorTool;
  canvas: CanvasConfig;
  ui: EditorUIState;
  viewport: ViewportState;
  elements: EditorElement[];
  selectedId: string | null;
  activeShapeCategory: ShapeCategory;
  pendingShapeAssetId: string | null;
  imagePanel: ImagePanelState;
  imageAssets: ImageAssetsState;
  smartGuides: SmartGuide[];
  history: EditorHistoryState;
  setActiveMaterialTab: (tab: MaterialTab) => void;
  setActiveShapeCategory: (category: ShapeCategory) => void;
  setPendingShapeAsset: (shapeId: string | null) => void;
  setImagePanelMode: (mode: ImagePanelMode) => void;
  updateImagePanel: (patch: Partial<ImagePanelState>) => void;
  setImageAssets: (
    assets: Partial<Pick<ImageAssetsState, "uploads" | "aiGenerated">>,
  ) => void;
  addUploadedImageAsset: (asset: ImageAsset) => void;
  addAiImageAsset: (asset: ImageAsset) => void;
  clearUploadedImages: () => void;
  clearAiGeneratedImages: () => void;
  setViewport: (viewport: ViewportState) => void;
  setSmartGuides: (guides: SmartGuide[]) => void;
  setTool: (tool: EditorTool) => void;
  setCanvasWidth: (width: number) => void;
  setCanvasHeight: (height: number) => void;
  toggleAspectRatioLock: () => void;
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setBackgroundMode: (mode: BackgroundMode) => void;
  setCanvasBackgroundColor: (color: string) => void;
  setCanvasBackgroundImage: (dataUrl: string | null) => void;
  resetCanvasBackground: () => void;
  addTextElement: (x: number, y: number) => string;
  addShapeElement: (x: number, y: number) => string | null;
  addImageElement: (asset: ImageAsset, position?: { x: number; y: number }) => string;
  selectElement: (id: string) => void;
  clearSelection: () => void;
  updateTextElement: (id: string, patch: TextElementPatch) => void;
  updateShapeElement: (id: string, patch: ShapeElementPatch) => void;
  updateImageElement: (id: string, patch: ImageElementPatch) => void;
  replaceImageElement: (id: string, asset: ImageAsset) => void;
  updateTextPosition: (id: string, x: number, y: number) => void;
  updateElementPosition: (id: string, x: number, y: number) => void;
  updateElementTransform: (id: string, patch: ElementTransformPatch) => void;
  deleteElement: (id: string) => void;
  alignElement: (id: string, mode: ElementAlignMode) => void;
  moveElementLayer: (id: string, mode: ElementLayerMode) => void;
  beginInteraction: () => void;
  endInteraction: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  serializeDraft: () => EditorDraftSnapshot;
  hydrateDraft: (draft: EditorDraftSnapshot) => void;
  resetEditorSession: () => void;
};

const MIN_CANVAS_SIZE = 100;
const MAX_CANVAS_SIZE = 3000;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.01;
const DEFAULT_CANVAS_WIDTH = 600;
const DEFAULT_CANVAS_HEIGHT = 800;
const DEFAULT_BACKGROUND_COLOR = "#ffffff";
const HISTORY_LIMIT = 50;
const DEFAULT_IMAGE_FILTER = {
  name: "none" as ImageFilterName,
  cssValue: "none",
};
const DEFAULT_TEXT_CONTENT = "编辑文字";

const DEFAULT_IMAGE_PANEL_STATE: ImagePanelState = {
  mode: "ai",
  aiPrompt: "",
  aiStyle: "none",
  aiRatio: "1:1",
  aiModel: "qwen-pro",
  negativePrompt: "",
  advancedOpen: true,
  uploadError: null,
  aiError: null,
  isGenerating: false,
  aiTaskId: null,
  aiStage: null,
  aiStatusText: null,
};

const DEFAULT_VIEWPORT: ViewportState = {
  scrollLeft: 0,
  scrollTop: 0,
};

function createEmptyHistory(): EditorHistoryState {
  return {
    past: [],
    future: [],
    interactionBefore: null,
    isApplying: false,
  };
}

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function safeImagePanelSnapshot(panel: ImagePanelState): DraftImagePanelState {
  return {
    mode: panel.mode,
    aiPrompt: panel.aiPrompt,
    aiStyle: panel.aiStyle,
    aiRatio: panel.aiRatio,
    aiModel: panel.aiModel,
    negativePrompt: panel.negativePrompt,
    advancedOpen: panel.advancedOpen,
  };
}

function createDraftSnapshot(state: EditorState): EditorDraftSnapshot {
  return {
    version: 1,
    canvas: cloneData(state.canvas),
    elements: cloneData(state.elements),
    selectedId: state.selectedId,
    ui: {
      isAspectRatioLocked: state.ui.isAspectRatioLocked,
      aspectRatio: state.ui.aspectRatio,
      zoom: state.ui.zoom,
    },
    activeMaterialTab: state.activeMaterialTab,
    activeShapeCategory: state.activeShapeCategory,
    imagePanel: safeImagePanelSnapshot(state.imagePanel),
    viewport: { ...state.viewport },
    updatedAt: new Date().toISOString(),
  };
}

function limitHistory(snapshots: EditorDraftSnapshot[]) {
  return snapshots.slice(Math.max(0, snapshots.length - HISTORY_LIMIT));
}

function nextHistoryForMutation(state: EditorState): EditorHistoryState {
  if (state.history.isApplying || state.history.interactionBefore) {
    return state.history;
  }

  return {
    past: limitHistory([...state.history.past, createDraftSnapshot(state)]),
    future: [],
    interactionBefore: null,
    isApplying: false,
  };
}

function draftToState(draft: EditorDraftSnapshot) {
  const draftElements = draft.elements ?? [];
  const selectedExists = draft.selectedId
    ? draftElements.some((element) => element.id === draft.selectedId)
    : false;

  return {
    activeMaterialTab: draft.activeMaterialTab ?? "text",
    tool: "select" as EditorTool,
    canvas: cloneData(draft.canvas),
    ui: {
      isAspectRatioLocked: draft.ui?.isAspectRatioLocked ?? true,
      aspectRatio:
        draft.ui?.aspectRatio ??
        (draft.canvas.width > 0 && draft.canvas.height > 0
          ? draft.canvas.width / draft.canvas.height
          : DEFAULT_CANVAS_WIDTH / DEFAULT_CANVAS_HEIGHT),
      zoom: clampZoom(draft.ui?.zoom ?? 1),
    },
    viewport: draft.viewport ?? DEFAULT_VIEWPORT,
    elements: cloneData(draftElements),
    selectedId: selectedExists ? draft.selectedId : null,
    activeShapeCategory: draft.activeShapeCategory ?? "basic",
    pendingShapeAssetId: null,
    imagePanel: {
      ...DEFAULT_IMAGE_PANEL_STATE,
      ...draft.imagePanel,
      uploadError: null,
      aiError: null,
      isGenerating: false,
      aiTaskId: null,
      aiStage: null,
      aiStatusText: null,
    },
    smartGuides: [],
  };
}

function clampCanvasSize(value: number) {
  if (!Number.isFinite(value)) {
    return MIN_CANVAS_SIZE;
  }

  return Math.min(MAX_CANVAS_SIZE, Math.max(MIN_CANVAS_SIZE, Math.round(value)));
}

function clampZoom(value: number) {
  if (!Number.isFinite(value)) {
    return 1;
  }

  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(value.toFixed(2))));
}

function getFittedImageSize(asset: ImageAsset, canvas: CanvasConfig) {
  const naturalWidth = Math.max(1, asset.width);
  const naturalHeight = Math.max(1, asset.height);
  const maxWidth = canvas.width * 0.5;
  const maxHeight = canvas.height * 0.5;
  const scale = Math.min(maxWidth / naturalWidth, maxHeight / naturalHeight, 1);

  return {
    width: Math.round(naturalWidth * scale),
    height: Math.round(naturalHeight * scale),
  };
}

function createImageElement(
  asset: ImageAsset,
  canvas: CanvasConfig,
  elements: EditorElement[],
  position?: { x: number; y: number },
): ImageElement {
  const id = createElementId("image");
  const size = getFittedImageSize(asset, canvas);
  const centerX = position?.x ?? canvas.width / 2;
  const centerY = position?.y ?? canvas.height / 2;

  return {
    id,
    type: "image",
    x: Math.round(centerX - size.width / 2),
    y: Math.round(centerY - size.height / 2),
    width: size.width,
    height: size.height,
    rotation: 0,
    opacity: 1,
    zIndex: getNextZIndex(elements),
    assetId: asset.id,
    src: asset.url,
    thumbnailSrc: asset.thumbnailUrl,
    ossKey: asset.ossKey,
    source: asset.source,
    naturalWidth: asset.width,
    naturalHeight: asset.height,
    filter: DEFAULT_IMAGE_FILTER,
    flipX: false,
    flipY: false,
    mask: {
      type: "none",
      borderRadius: 0,
    },
    stroke: {
      enabled: false,
      color: "#111827",
      width: 1,
      style: "solid",
    },
    shadow: {
      enabled: false,
      color: "#000000",
      offsetX: 0,
      offsetY: 6,
      blur: 16,
    },
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  activeMaterialTab: "text",
  tool: "select",
  canvas: {
    width: DEFAULT_CANVAS_WIDTH,
    height: DEFAULT_CANVAS_HEIGHT,
    backgroundMode: "color",
    backgroundColor: DEFAULT_BACKGROUND_COLOR,
    backgroundImage: null,
  },
  ui: {
    isAspectRatioLocked: true,
    aspectRatio: DEFAULT_CANVAS_WIDTH / DEFAULT_CANVAS_HEIGHT,
    zoom: 1,
  },
  viewport: DEFAULT_VIEWPORT,
  elements: [],
  selectedId: null,
  activeShapeCategory: "basic",
  pendingShapeAssetId: null,
  imagePanel: DEFAULT_IMAGE_PANEL_STATE,
  imageAssets: {
    presets: PRESET_IMAGES,
    uploads: [],
    aiGenerated: [],
  },
  smartGuides: [],
  history: createEmptyHistory(),
  setActiveMaterialTab: (tab) =>
    set({
      activeMaterialTab: tab,
    }),
  setActiveShapeCategory: (category) =>
    set({
      activeShapeCategory: category,
    }),
  setPendingShapeAsset: (shapeId) =>
    set({
      tool: shapeId ? "shape" : "select",
      selectedId: null,
      pendingShapeAssetId: shapeId,
      activeMaterialTab: "shape",
    }),
  setImagePanelMode: (mode) =>
    set((state) => ({
      imagePanel: {
        ...state.imagePanel,
        mode,
      },
    })),
  updateImagePanel: (patch) =>
    set((state) => ({
      imagePanel: {
        ...state.imagePanel,
        ...patch,
      },
    })),
  setImageAssets: (assets) =>
    set((state) => ({
      imageAssets: {
        ...state.imageAssets,
        uploads: assets.uploads ?? state.imageAssets.uploads,
        aiGenerated: assets.aiGenerated ?? state.imageAssets.aiGenerated,
      },
    })),
  addUploadedImageAsset: (asset) =>
    set((state) => ({
      imageAssets: {
        ...state.imageAssets,
        uploads: [asset, ...state.imageAssets.uploads],
      },
    })),
  addAiImageAsset: (asset) =>
    set((state) => ({
      imageAssets: {
        ...state.imageAssets,
        aiGenerated: [asset, ...state.imageAssets.aiGenerated],
      },
    })),
  clearUploadedImages: () =>
    set((state) => ({
      imageAssets: {
        ...state.imageAssets,
        uploads: [],
      },
    })),
  clearAiGeneratedImages: () =>
    set((state) => ({
      imageAssets: {
        ...state.imageAssets,
        aiGenerated: [],
      },
    })),
  setViewport: (viewport) =>
    set({
      viewport,
    }),
  setSmartGuides: (guides) =>
    set({
      smartGuides: guides,
    }),
  setTool: (tool) =>
    set((state) => ({
      tool,
      selectedId: tool === "text" || tool === "shape" ? null : state.selectedId,
      pendingShapeAssetId: tool === "shape" ? state.pendingShapeAssetId : null,
    })),
  setCanvasWidth: (width) =>
    set((state) => {
      const nextWidth = clampCanvasSize(width);
      const nextHeight = state.ui.isAspectRatioLocked
        ? clampCanvasSize(nextWidth / state.ui.aspectRatio)
        : state.canvas.height;

      return {
        history: nextHistoryForMutation(state),
        canvas: {
          ...state.canvas,
          width: nextWidth,
          height: nextHeight,
        },
      };
    }),
  setCanvasHeight: (height) =>
    set((state) => {
      const nextHeight = clampCanvasSize(height);
      const nextWidth = state.ui.isAspectRatioLocked
        ? clampCanvasSize(nextHeight * state.ui.aspectRatio)
        : state.canvas.width;

      return {
        history: nextHistoryForMutation(state),
        canvas: {
          ...state.canvas,
          width: nextWidth,
          height: nextHeight,
        },
      };
    }),
  toggleAspectRatioLock: () =>
    set((state) => {
      const isAspectRatioLocked = !state.ui.isAspectRatioLocked;

      return {
        history: nextHistoryForMutation(state),
        ui: {
          ...state.ui,
          isAspectRatioLocked,
          aspectRatio: isAspectRatioLocked
            ? state.canvas.width / state.canvas.height
            : state.ui.aspectRatio,
        },
      };
    }),
  setZoom: (zoom) =>
    set((state) => ({
      ui: {
        ...state.ui,
        zoom: clampZoom(zoom),
      },
    })),
  zoomIn: () =>
    set((state) => ({
      ui: {
        ...state.ui,
        zoom: clampZoom(state.ui.zoom + ZOOM_STEP),
      },
    })),
  zoomOut: () =>
    set((state) => ({
      ui: {
        ...state.ui,
        zoom: clampZoom(state.ui.zoom - ZOOM_STEP),
      },
    })),
  setBackgroundMode: (mode) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      canvas: {
        ...state.canvas,
        backgroundMode: mode,
      },
    })),
  setCanvasBackgroundColor: (color) =>
    set((state) => {
      const normalizedColor = normalizeHexColor(color);

      if (!normalizedColor) {
        return {};
      }

      return {
        history: nextHistoryForMutation(state),
        canvas: {
          ...state.canvas,
          backgroundMode: "color",
          backgroundColor: normalizedColor,
        },
      };
    }),
  setCanvasBackgroundImage: (dataUrl) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      canvas: {
        ...state.canvas,
        backgroundMode: dataUrl ? "image" : "color",
        backgroundImage: dataUrl,
      },
    })),
  resetCanvasBackground: () =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      canvas: {
        ...state.canvas,
        backgroundMode: "color",
        backgroundColor: DEFAULT_BACKGROUND_COLOR,
        backgroundImage: null,
      },
    })),
  addTextElement: (x, y) => {
    const id = createElementId("text");

    set((state) => ({
      history: nextHistoryForMutation(state),
      tool: "select",
      selectedId: id,
      elements: [
        ...state.elements,
        withMeasuredTextHeight({
          id,
          type: "text",
          x,
          y,
          width: 240,
          height: 40,
          autoHeight: true,
          rotation: 0,
          opacity: 1,
          zIndex: getNextZIndex(state.elements),
          text: DEFAULT_TEXT_CONTENT,
          fontSize: 20,
          fontFamily: "Microsoft YaHei",
          fill: "#000000",
          fontWeight: "normal",
          fontStyle: "normal",
          textDecoration: "",
          align: "left",
          letterSpacing: 0,
          lineHeight: 1.2,
          shadowEnabled: false,
          shadowColor: "#000000",
          shadowBlur: 0,
          shadowOffsetX: 0,
          shadowOffsetY: 0,
        }),
      ],
    }));

    return id;
  },
  addShapeElement: (x, y) => {
    const id = createElementId("shape");
    let createdId: string | null = null;

    set((state) => {
      if (!state.pendingShapeAssetId) {
        return {};
      }

      const asset = getShapeAssetById(state.pendingShapeAssetId);

      if (!asset) {
        return {
          tool: "select",
          pendingShapeAssetId: null,
        };
      }

      createdId = id;

      return {
        history: nextHistoryForMutation(state),
        tool: "select",
        pendingShapeAssetId: null,
        selectedId: id,
        elements: [
          ...state.elements,
          {
            id,
            type: "shape",
            x: Math.round(x - asset.defaultWidth / 2),
            y: Math.round(y - asset.defaultHeight / 2),
            width: asset.defaultWidth,
            height: asset.defaultHeight,
            rotation: 0,
            opacity: 1,
            zIndex: getNextZIndex(state.elements),
            shapeId: asset.id,
            shapeKind: asset.kind,
            defaultColor: asset.defaultColor,
            fill: asset.defaultColor,
            strokeEnabled: false,
            stroke: "#111827",
            strokeWidth: 2,
            shadowEnabled: false,
            shadowColor: "#000000",
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowOffsetY: 6,
            viewBoxWidth: asset.viewBoxWidth,
            viewBoxHeight: asset.viewBoxHeight,
            viewBoxX: asset.viewBoxX,
            viewBoxY: asset.viewBoxY,
            paths: asset.paths,
          },
        ],
      };
    });

    return createdId;
  },
  addImageElement: (asset, position) => {
    const imageElementId = createElementId("image");
    let createdId = imageElementId;

    set((state) => {
      const element = {
        ...createImageElement(asset, state.canvas, state.elements, position),
        id: imageElementId,
      };

      createdId = element.id;

      return {
        history: nextHistoryForMutation(state),
        tool: "select",
        selectedId: element.id,
        activeMaterialTab: "image",
        elements: [...state.elements, element],
      };
    });

    return createdId;
  },
  selectElement: (id) =>
    set({
      tool: "select",
      selectedId: id,
    }),
  clearSelection: () =>
    set({
      tool: "select",
      selectedId: null,
    }),
  updateTextElement: (id, patch) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      elements: state.elements.map((element) =>
        element.id === id && element.type === "text"
          ? withMeasuredTextHeight({ ...element, ...patch })
          : element,
      ),
    })),
  updateShapeElement: (id, patch) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      elements: state.elements.map((element) =>
        element.id === id && element.type === "shape"
          ? { ...element, ...patch }
          : element,
      ),
    })),
  updateImageElement: (id, patch) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      elements: state.elements.map((element) =>
        element.id === id && element.type === "image"
          ? { ...element, ...patch }
          : element,
      ),
    })),
  replaceImageElement: (id, asset) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      elements: state.elements.map((element) =>
        element.id === id && element.type === "image"
          ? {
              ...element,
              assetId: asset.id,
              src: asset.url,
              thumbnailSrc: asset.thumbnailUrl,
              ossKey: asset.ossKey,
              source: asset.source,
              naturalWidth: asset.width,
              naturalHeight: asset.height,
              crop: undefined,
            }
          : element,
      ),
    })),
  updateTextPosition: (id, x, y) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      elements: state.elements.map((element) =>
        element.id === id && element.type === "text"
          ? { ...element, x, y }
          : element,
      ),
    })),
  updateElementPosition: (id, x, y) =>
    set((state) => ({
      elements: state.elements.map((element) =>
        element.id === id ? { ...element, x, y } : element,
      ),
    })),
  updateElementTransform: (id, patch) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      elements: state.elements.map((element) =>
        element.id === id
          ? element.type === "text"
            ? withMeasuredTextHeight({
                ...element,
                ...patch,
                autoHeight: patch.autoHeight ?? element.autoHeight,
              })
            : { ...element, ...patch }
          : element,
      ),
    })),
  deleteElement: (id) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      selectedId: state.selectedId === id ? null : state.selectedId,
      elements: state.elements.filter((element) => element.id !== id),
    })),
  alignElement: (id, mode) =>
    set((state) => ({
      history: nextHistoryForMutation(state),
      elements: state.elements.map((element) => {
        if (element.id !== id) {
          return element;
        }

        if (mode === "left") {
          return { ...element, x: 0 };
        }

        if (mode === "center") {
          return {
            ...element,
            x: Math.round((state.canvas.width - element.width) / 2),
          };
        }

        if (mode === "right") {
          return {
            ...element,
            x: Math.round(state.canvas.width - element.width),
          };
        }

        if (mode === "top") {
          return { ...element, y: 0 };
        }

        if (mode === "bottom") {
          return {
            ...element,
            y: Math.round(state.canvas.height - element.height),
          };
        }

        return {
          ...element,
          y: Math.round((state.canvas.height - element.height) / 2),
        };
      }),
    })),
  moveElementLayer: (id, mode) =>
    set((state) => {
      const sorted = [...state.elements].sort((a, b) => a.zIndex - b.zIndex);
      const currentIndex = sorted.findIndex((element) => element.id === id);

      if (currentIndex < 0) {
        return {};
      }

      const targetIndex =
        mode === "front"
          ? sorted.length - 1
          : mode === "back"
            ? 0
            : mode === "forward"
              ? Math.min(sorted.length - 1, currentIndex + 1)
              : Math.max(0, currentIndex - 1);

      if (targetIndex === currentIndex) {
        return {};
      }

      const [moved] = sorted.splice(currentIndex, 1);
      sorted.splice(targetIndex, 0, moved);
      const nextById = new Map(
        sorted.map((element, index) => [
          element.id,
          {
            ...element,
            zIndex: index + 1,
          },
        ]),
      );

      return {
        history: nextHistoryForMutation(state),
        elements: state.elements.map((element) => nextById.get(element.id) ?? element),
      };
    }),
  beginInteraction: () =>
    set((state) => {
      if (state.history.interactionBefore) {
        return {};
      }

      return {
        history: {
          ...state.history,
          interactionBefore: createDraftSnapshot(state),
          future: [],
        },
      };
    }),
  endInteraction: () =>
    set((state) => {
      const before = state.history.interactionBefore;

      if (!before) {
        return {
          smartGuides: [],
        };
      }

      return {
        smartGuides: [],
        history: {
          past: limitHistory([...state.history.past, before]),
          future: [],
          interactionBefore: null,
          isApplying: false,
        },
      };
    }),
  undo: () =>
    set((state) => {
      const previous = state.history.past.at(-1);

      if (!previous) {
        return {};
      }

      const current = createDraftSnapshot(state);

      return {
        ...draftToState(previous),
        history: {
          past: state.history.past.slice(0, -1),
          future: [current, ...state.history.future],
          interactionBefore: null,
          isApplying: false,
        },
      };
    }),
  redo: () =>
    set((state) => {
      const next = state.history.future[0];

      if (!next) {
        return {};
      }

      const current = createDraftSnapshot(state);

      return {
        ...draftToState(next),
        history: {
          past: limitHistory([...state.history.past, current]),
          future: state.history.future.slice(1),
          interactionBefore: null,
          isApplying: false,
        },
      };
    }),
  canUndo: () => get().history.past.length > 0,
  canRedo: () => get().history.future.length > 0,
  serializeDraft: () => createDraftSnapshot(get()),
  hydrateDraft: (draft) =>
    set({
      ...draftToState(draft),
      history: createEmptyHistory(),
    }),
  resetEditorSession: () =>
    set({
      activeMaterialTab: "text",
      tool: "select",
      canvas: {
        width: DEFAULT_CANVAS_WIDTH,
        height: DEFAULT_CANVAS_HEIGHT,
        backgroundMode: "color",
        backgroundColor: DEFAULT_BACKGROUND_COLOR,
        backgroundImage: null,
      },
      ui: {
        isAspectRatioLocked: true,
        aspectRatio: DEFAULT_CANVAS_WIDTH / DEFAULT_CANVAS_HEIGHT,
        zoom: 1,
      },
      viewport: DEFAULT_VIEWPORT,
      elements: [],
      selectedId: null,
      activeShapeCategory: "basic",
      pendingShapeAssetId: null,
      imagePanel: DEFAULT_IMAGE_PANEL_STATE,
      imageAssets: {
        presets: PRESET_IMAGES,
        uploads: [],
        aiGenerated: [],
      },
      smartGuides: [],
      history: createEmptyHistory(),
    }),
}));
