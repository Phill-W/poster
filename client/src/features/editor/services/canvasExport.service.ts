export async function exportCanvasToPng(fileName = "poster.png") {
  const canvas = document.querySelector<HTMLCanvasElement>(
    ".konvajs-content canvas",
  );

  if (!canvas) {
    throw new Error("未找到可导出的画布");
  }

  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");

  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
