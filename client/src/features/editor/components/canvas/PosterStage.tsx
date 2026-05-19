import { useEffect, useMemo, useRef, useState } from "react";
import type { KonvaEventObject } from "konva/lib/Node";
import { Layer, Stage } from "react-konva";

import bringToFrontIcon from "../../../../assets/iconfont/move_top.png";
import moveDownOneIcon from "../../../../assets/iconfont/down_one.png";
import moveUpOneIcon from "../../../../assets/iconfont/up_one.png";
import sendToBackIcon from "../../../../assets/iconfont/move_down.png";
import { useEditorStore } from "../../store/editor.store";
import type { TextElement } from "../../types";
import { getTextElementHeight } from "../../utils/textMetrics";
import CanvasBackground from "./CanvasBackground";
import ElementLayer from "./ElementLayer";

type ContextMenuState = {
  elementId: string;
  x: number;
  y: number;
};

const layerMenuActions = [
  {
    label: "上移一层",
    mode: "forward",
    icon: moveUpOneIcon,
    separatorBefore: false,
  },
  {
    label: "下移一层",
    mode: "backward",
    icon: moveDownOneIcon,
    separatorBefore: false,
  },
  {
    label: "置于顶层",
    mode: "front",
    icon: bringToFrontIcon,
    separatorBefore: true,
  },
  {
    label: "置于底层",
    mode: "back",
    icon: sendToBackIcon,
    separatorBefore: false,
  },
] as const;

function PosterStage() {
  const tool = useEditorStore((state) => state.tool);
  const canvas = useEditorStore((state) => state.canvas);
  const zoom = useEditorStore((state) => state.ui.zoom);
  const elements = useEditorStore((state) => state.elements);
  const addTextElement = useEditorStore((state) => state.addTextElement);
  const addShapeElement = useEditorStore((state) => state.addShapeElement);
  const pendingShapeAssetId = useEditorStore(
    (state) => state.pendingShapeAssetId,
  );
  const clearSelection = useEditorStore((state) => state.clearSelection);
  const updateTextElement = useEditorStore((state) => state.updateTextElement);
  const deleteElement = useEditorStore((state) => state.deleteElement);
  const moveElementLayer = useEditorStore((state) => state.moveElementLayer);
  const beginInteraction = useEditorStore((state) => state.beginInteraction);
  const endInteraction = useEditorStore((state) => state.endInteraction);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const initialTextRef = useRef("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const contextMenuRef = useRef<HTMLDivElement | null>(null);
  const editingElement = useMemo(
    () =>
      elements.find(
        (element): element is TextElement =>
          element.id === editingTextId && element.type === "text",
      ) ?? null,
    [editingTextId, elements],
  );
  const editingTextHeight = editingElement
    ? getTextElementHeight(editingElement)
    : 0;

  useEffect(() => {
    if (!editingTextId || !textareaRef.current) {
      return;
    }

    textareaRef.current.focus();
    textareaRef.current.select();
  }, [editingTextId]);

  useEffect(() => {
    if (!contextMenu) {
      return;
    }

    const closeOnPointerDown = (event: PointerEvent) => {
      if (!contextMenuRef.current?.contains(event.target as Node)) {
        setContextMenu(null);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setContextMenu(null);
      }
    };
    const closeOnScroll = () => {
      setContextMenu(null);
    };

    document.addEventListener("pointerdown", closeOnPointerDown);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("scroll", closeOnScroll, true);

    return () => {
      document.removeEventListener("pointerdown", closeOnPointerDown);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("scroll", closeOnScroll, true);
    };
  }, [contextMenu]);

  const startEditingText = (id: string) => {
    const element = elements.find(
      (currentElement): currentElement is TextElement =>
        currentElement.id === id && currentElement.type === "text",
    );

    if (!element) {
      return;
    }

    setEditingTextId(id);
    setDraftText(element.text);
    initialTextRef.current = element.text;
    beginInteraction();
  };

  const finishEditing = () => {
    if (!editingElement) {
      setEditingTextId(null);
      return;
    }

    if (draftText.trim().length === 0) {
      deleteElement(editingElement.id);
    }

    setEditingTextId(null);
    endInteraction();
  };

  const handleStageMouseDown = (event: KonvaEventObject<MouseEvent>) => {
    const stage = event.target.getStage();

    if (!stage || event.target !== stage) {
      return;
    }

    setContextMenu(null);

    const pointer = stage.getPointerPosition();

    if (!pointer) {
      return;
    }

    if (tool === "text") {
      addTextElement(pointer.x / zoom, pointer.y / zoom);
      return;
    }

    if (tool === "shape" && pendingShapeAssetId) {
      addShapeElement(pointer.x / zoom, pointer.y / zoom);
      return;
    }

    clearSelection();
  };

  const isDrawingTool =
    tool === "text" || (tool === "shape" && Boolean(pendingShapeAssetId));
  const runContextAction = (action: () => void) => {
    action();
    setContextMenu(null);
  };

  return (
    <div
      className="relative"
      style={{
        width: canvas.width * zoom,
        height: canvas.height * zoom,
      }}
    >
      <Stage
        width={canvas.width * zoom}
        height={canvas.height * zoom}
        scaleX={zoom}
        scaleY={zoom}
        onMouseDown={handleStageMouseDown}
        className={isDrawingTool ? "cursor-crosshair" : "cursor-default"}
      >
        <Layer>
          <CanvasBackground canvas={canvas} />
          <ElementLayer
            onEditText={startEditingText}
            editingTextId={editingTextId}
            onOpenContextMenu={(elementId, position) => {
              setContextMenu({
                elementId,
                x: position.x,
                y: position.y,
              });
            }}
          />
        </Layer>
      </Stage>

      {contextMenu ? (
        <div
          ref={contextMenuRef}
          className="fixed z-50 w-40 overflow-hidden rounded-[10px] border border-[#d8dee9] bg-white p-1 text-[13px] font-semibold text-[#1f2937] shadow-[0_18px_34px_rgba(15,23,42,0.18)] ring-1 ring-white/70"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
          }}
        >
          {layerMenuActions.map((action) => (
            <button
              key={action.mode}
              type="button"
              className={`group flex h-9 w-full items-center gap-2 rounded-[7px] border border-transparent px-2.5 text-left transition hover:border-[#cfe3ff] hover:bg-[#eef6ff] hover:text-[#1677ff] ${
                action.separatorBefore ? "mt-1 border-t-[#edf0f5]" : ""
              }`}
              onClick={() =>
                runContextAction(() =>
                  moveElementLayer(contextMenu.elementId, action.mode),
                )
              }
            >
                <img
                  src={action.icon}
                  alt=""
                  className="h-[25px] w-[25px] shrink-0 object-contain opacity-90 mix-blend-multiply transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              <span className="leading-none">{action.label}</span>
            </button>
          ))}
        </div>
      ) : null}

      {editingElement ? (
        <textarea
          ref={textareaRef}
          value={draftText}
          onChange={(event) => {
            const text = event.target.value;

            setDraftText(text);
            updateTextElement(editingElement.id, { text });
          }}
          onBlur={finishEditing}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.currentTarget.blur();
            }

            if (event.key === "Escape") {
              updateTextElement(editingElement.id, {
                text: initialTextRef.current,
              });
              setDraftText(initialTextRef.current);
              setEditingTextId(null);
              endInteraction();
            }
          }}
          className="absolute z-10 resize-none overflow-hidden border-2 border-dashed border-[#1677ff] bg-transparent text-[#111827] outline-none"
          style={{
            left: editingElement.x * zoom,
            top: editingElement.y * zoom,
            width: editingElement.width * zoom,
            height: editingTextHeight * zoom,
            fontFamily: editingElement.fontFamily,
            fontSize: editingElement.fontSize * zoom,
            fontWeight: editingElement.fontWeight,
            fontStyle: editingElement.fontStyle,
            textDecoration: editingElement.textDecoration,
            lineHeight: `${editingElement.fontSize * editingElement.lineHeight * zoom}px`,
            letterSpacing: editingElement.letterSpacing * zoom,
            paddingTop: 0,
            paddingBottom: 0,
            color: editingElement.fill,
            opacity: editingElement.opacity,
            transform: `rotate(${editingElement.rotation}deg)`,
            transformOrigin: "center center",
          }}
          aria-label="编辑文本"
        />
      ) : null}
    </div>
  );
}

export default PosterStage;
