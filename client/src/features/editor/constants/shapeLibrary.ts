import festivalManifest from "../../../assets/shape/festival_shape/manifest.json";
import type { ShapeCategory, ShapePath } from "../types";

export type ShapeAsset = {
  id: string;
  name: string;
  category: ShapeCategory;
  kind: "svg";
  defaultColor: string;
  defaultWidth: number;
  defaultHeight: number;
  viewBoxWidth: number;
  viewBoxHeight: number;
  viewBoxX: number;
  viewBoxY: number;
  paths: ShapePath[];
};

type SvgModuleMap = Record<string, string>;
type ShapeSource = {
  category: ShapeCategory;
  prefix: string;
  modules: SvgModuleMap;
  names?: Record<string, string>;
};

const DEFAULT_SHAPE_SIZE = 150;
const SVG_PREVIEW_COLOR = "#e6007e";

const geometryModules = import.meta.glob<string>(
  "../../../assets/shape/geometry_shape/*.svg",
  { eager: true, import: "default", query: "?raw" },
);
const festivalModules = import.meta.glob<string>(
  "../../../assets/shape/festival_shape/*.svg",
  { eager: true, import: "default", query: "?raw" },
);
const otherModules = import.meta.glob<string>(
  "../../../assets/shape/other/*.svg",
  { eager: true, import: "default", query: "?raw" },
);

const festivalNames = (festivalManifest as Array<{ file: string; name: string }>).reduce<
  Record<string, string>
>((names, item) => {
  names[item.file] = item.name;
  return names;
}, {});

const basicNames: Record<string, string> = {
  "bookmark-star-figure-form-geometry-graphic-svgrepo-com.svg": "书签星形",
  "circle-shape-figure-form-geometry-graphic-svgrepo-com.svg": "圆形",
  "cross-figure-form-geometry-graphic-line-svgrepo-com.svg": "十字形",
  "cube-geometry-shape-figure-form-graphic-svgrepo-com.svg": "立方体",
  "cylinder-geometry-shape-figure-form-graphic-svgrepo-com.svg": "圆柱体",
  "decagon-shape-figure-form-geometry-graphic-svgrepo-com.svg": "十边形",
  "diamond-figure-form-geometry-graphic-line-svgrepo-com.svg": "菱形",
  "ellipse-figure-form-geometry-graphic-line-svgrepo-com.svg": "椭圆形",
  "geometry-heptagon-shape-figure-form-graphic-svgrepo-com.svg": "七边形",
  "geometry-pyramid-figure-form-graphic-line-svgrepo-com.svg": "棱锥",
  "geometry-shape-square-figure-form-graphic-svgrepo-com.svg": "正方形",
  "graphic-nonagon-figure-form-geometry-line-svgrepo-com.svg": "九边形",
  "hexagon-figure-form-geometry-graphic-line-svgrepo-com.svg": "六边形",
  "octagon-figure-form-geometry-graphic-line-svgrepo-com.svg": "八边形",
  "parallelogram-figure-form-geometry-graphic-line-svgrepo-com.svg": "平行四边形",
  "pentagon-figure-form-geometry-graphic-line-svgrepo-com.svg": "五边形",
  "prism-triangular-figure-form-geometry-graphic-svgrepo-com.svg": "三棱柱",
  "rectangle-figure-form-geometry-graphic-line-svgrepo-com.svg": "矩形",
  "shape-triangle-figure-form-geometry-graphic-svgrepo-com.svg": "三角形",
  "star-figure-form-geometry-graphic-line-2-svgrepo-com.svg": "星形 2",
  "star-figure-form-geometry-graphic-line-3-svgrepo-com.svg": "星形 3",
  "star-figure-form-geometry-graphic-line-4-svgrepo-com.svg": "星形 4",
  "star-figure-form-geometry-graphic-line-5-svgrepo-com.svg": "星形 5",
  "star-figure-form-geometry-graphic-line-6-svgrepo-com.svg": "星形 6",
  "star-figure-form-geometry-graphic-line-svgrepo-com.svg": "五角星",
  "trapezoid-figure-form-geometry-graphic-line-svgrepo-com.svg": "梯形",
};

const festivalNameOverrides: Record<string, string> = {
  "auspicious_cloud_xiangyun.svg": "祥云",
  "balloon_qiqiu.svg": "气球",
  "childrens_day_61.svg": "六一儿童节",
  "double_ninth_chongyangjie.svg": "重阳节",
  "duanwu_dragon_boat_festival.svg": "端午节",
  "fathers_day_fuqinjie.svg": "父亲节",
  "firework_yanhua.svg": "烟花",
  "flower_huaduo.svg": "花朵",
  "gift_liwu.svg": "礼物",
  "heart_aixin.svg": "爱心",
  "jade_rabbit_yutu.svg": "玉兔",
  "labor_day_laodongjie.svg": "劳动节",
  "lantern_denglong.svg": "灯笼",
  "love_520.svg": "520",
  "mid_autumn_zhongqiu.svg": "中秋节",
  "mooncake_yuebing.svg": "月饼",
  "moon_yueliang.svg": "月亮",
  "mothers_day_muqinjie.svg": "母亲节",
  "national_day_guoqing.svg": "国庆节",
  "new_years_day_yuandan.svg": "元旦",
  "qingming_horizontal.svg": "清明节横版",
  "qingming_vertical.svg": "清明节竖版",
  "qixi_valentines_day.svg": "七夕情人节",
  "shuangjiang_frost_descent.svg": "霜降",
  "snowflake_xuehua.svg": "雪花",
  "spring_festival_chunjie.svg": "春节",
  "teachers_day_ganenjiaoshijie.svg": "教师节",
  "winter_solstice_dongzhi.svg": "冬至",
  "womens_day_38.svg": "妇女节",
  "yuanxiao_lantern_festival.svg": "元宵节",
  "zongzi_zongzi.svg": "粽子",
};

const otherNames: Record<string, string> = {
  "accelerate-svgrepo-com.svg": "加速",
  "address-svgrepo-com.svg": "地址",
  "bank-svgrepo-com.svg": "银行",
  "business-svgrepo-com.svg": "商务",
  "calendar-svgrepo-com.svg": "日历",
  "cell-phone-svgrepo-com.svg": "手机",
  "circle-user-svgrepo-com.svg": "用户头像",
  "cloud-fog-svgrepo-com.svg": "雾云",
  "cloud-moon-svgrepo-com.svg": "夜云",
  "column-chart-svgrepo-com.svg": "柱状图",
  "company-svgrepo-com.svg": "公司",
  "computer-svgrepo-com.svg": "电脑",
  "conversation-svgrepo-com.svg": "对话",
  "creativity-svgrepo-com.svg": "创意",
  "dazzling-star-svgrepo-com.svg": "闪耀星",
  "document-svgrepo-com.svg": "文档",
  "face-frown-svgrepo-com.svg": "难过表情",
  "face-smile-svgrepo-com.svg": "微笑表情",
  "gear-svgrepo-com.svg": "齿轮",
  "heat-alt-svgrepo-com.svg": "热气",
  "mail-svgrepo-com.svg": "邮件",
  "network-svgrepo-com.svg": "网络",
  "notify-svgrepo-com.svg": "通知",
  "pentagon-svgrepo-com.svg": "五边形",
  "photo-svgrepo-com.svg": "图片",
  "pie-chart-svgrepo-com.svg": "饼图",
  "set-up-svgrepo-com.svg": "设置",
  "snow-alt-1-svgrepo-com.svg": "雪花",
  "sunrise-svgrepo-com.svg": "日出",
  "sunset-svgrepo-com.svg": "日落",
  "temperature-half-svgrepo-com.svg": "温度",
  "thumbs-up-svgrepo-com.svg": "点赞",
  "trophy-svgrepo-com.svg": "奖杯",
  "upload-svgrepo-com.svg": "上传",
  "user-svgrepo-com.svg": "用户",
};

export const SHAPE_CATEGORIES: Array<{
  key: ShapeCategory;
  label: string;
}> = [
  { key: "basic", label: "基础" },
  { key: "festival", label: "节日" },
  { key: "other", label: "其它" },
];

function getFileName(path: string) {
  return path.split("/").pop() ?? path;
}

function getBaseName(fileName: string) {
  return fileName.replace(/\.svg$/i, "");
}

function toTitleName(fileName: string) {
  return getBaseName(fileName)
    .replace(/-?svgrepo-?com$/i, "")
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function parseAttributes(source: string) {
  const attributes: Record<string, string> = {};
  const attributePattern = /([\w:-]+)\s*=\s*"([^"]*)"/g;
  let match: RegExpExecArray | null;

  while ((match = attributePattern.exec(source))) {
    attributes[match[1]] = match[2];
  }

  return attributes;
}

function parseViewBox(svg: string) {
  const viewBoxMatch = svg.match(/viewBox\s*=\s*"([^"]+)"/i);

  if (viewBoxMatch) {
    const [x, y, width, height] = viewBoxMatch[1]
      .trim()
      .split(/[\s,]+/)
      .map(Number);

    if ([x, y, width, height].every(Number.isFinite) && width > 0 && height > 0) {
      return { x, y, width, height };
    }
  }

  const svgTag = svg.match(/<svg\b[^>]*>/i)?.[0] ?? "";
  const attributes = parseAttributes(svgTag);
  const width = Number.parseFloat(attributes.width ?? "");
  const height = Number.parseFloat(attributes.height ?? "");

  return {
    x: 0,
    y: 0,
    width: Number.isFinite(width) && width > 0 ? width : 100,
    height: Number.isFinite(height) && height > 0 ? height : 100,
  };
}

function parseStyle(style: string | undefined) {
  if (!style) {
    return {};
  }

  return style.split(";").reduce<Record<string, string>>((styles, rule) => {
    const [key, value] = rule.split(":");

    if (key && value) {
      styles[key.trim()] = value.trim();
    }

    return styles;
  }, {});
}

function resolvePaint(paint: string | undefined, currentColor: string) {
  if (!paint || paint === "none") {
    return undefined;
  }

  return paint === "currentColor" ? currentColor : paint;
}

function parseSvgPaths(svg: string): ShapePath[] {
  const svgTag = svg.match(/<svg\b[^>]*>/i)?.[0] ?? "";
  const rootAttributes = parseAttributes(svgTag);
  const rootStyles = parseStyle(rootAttributes.style);
  const currentColor =
    rootAttributes.color ?? rootStyles.color ?? SVG_PREVIEW_COLOR;
  const rootFill = rootAttributes.fill ?? rootStyles.fill;
  const rootStroke = rootAttributes.stroke ?? rootStyles.stroke;
  const pathPattern = /<path\b[^>]*>/gi;
  const paths: ShapePath[] = [];
  let match: RegExpExecArray | null;

  while ((match = pathPattern.exec(svg))) {
    const attributes = parseAttributes(match[0]);
    const styles = parseStyle(attributes.style);
    const d = attributes.d;

    if (!d) {
      continue;
    }

    const rawFill = attributes.fill ?? styles.fill ?? rootFill;
    const rawStroke = attributes.stroke ?? styles.stroke ?? rootStroke;
    const strokeWidth = Number.parseFloat(
      attributes["stroke-width"] ?? styles["stroke-width"] ?? "2",
    );
    const fill = resolvePaint(rawFill, currentColor);
    const stroke = resolvePaint(rawStroke, currentColor);
    const hasVisibleStroke =
      Boolean(stroke) &&
      (!Number.isFinite(strokeWidth) || strokeWidth > 0);
    const hasExplicitFill = rawFill !== undefined;
    const finalFill =
      fill ?? (!hasExplicitFill && !hasVisibleStroke ? "#000000" : undefined);
    const originalMode = finalFill ? "fill" : "stroke";

    paths.push({
      d,
      fill: finalFill,
      fillRule:
        attributes["fill-rule"] === "evenodd" ||
        styles["fill-rule"] === "evenodd"
          ? "evenodd"
          : undefined,
      mode: originalMode,
      stroke,
      strokeLinecap: attributes["stroke-linecap"] as CanvasLineCap | undefined,
      strokeLinejoin: attributes["stroke-linejoin"] as CanvasLineJoin | undefined,
      strokeWidth:
        hasVisibleStroke && Number.isFinite(strokeWidth)
          ? strokeWidth
          : undefined,
    });
  }

  return paths;
}

function getDefaultColor(paths: ShapePath[]) {
  return (
    paths.find((path) => path.fill)?.fill ??
    paths.find((path) => path.stroke)?.stroke ??
    SVG_PREVIEW_COLOR
  );
}

function parseSvgName(svg: string, fileName: string, names?: Record<string, string>) {
  if (names?.[fileName]) {
    return names[fileName];
  }

  const title = svg.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();

  if (title) {
    return title;
  }

  const ariaLabel = svg.match(/aria-label\s*=\s*"([^"]+)"/i)?.[1]?.trim();

  return ariaLabel || toTitleName(fileName);
}

function getDefaultSize(viewBoxWidth: number, viewBoxHeight: number) {
  if (viewBoxWidth >= viewBoxHeight) {
    return {
      width: DEFAULT_SHAPE_SIZE,
      height: Math.max(40, Math.round((DEFAULT_SHAPE_SIZE * viewBoxHeight) / viewBoxWidth)),
    };
  }

  return {
    width: Math.max(40, Math.round((DEFAULT_SHAPE_SIZE * viewBoxWidth) / viewBoxHeight)),
    height: DEFAULT_SHAPE_SIZE,
  };
}

function createShapeAssets({
  category,
  prefix,
  modules,
  names,
}: ShapeSource): ShapeAsset[] {
  return Object.entries(modules)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([path, svg]) => {
      const fileName = getFileName(path);
      const baseName = getBaseName(fileName);
      const viewBox = parseViewBox(svg);
      const defaultSize = getDefaultSize(viewBox.width, viewBox.height);
      const paths = parseSvgPaths(svg);

      return {
        id: `${prefix}-${baseName}`,
        name: parseSvgName(svg, fileName, names),
        category,
        kind: "svg" as const,
        defaultColor: getDefaultColor(paths),
        defaultWidth: defaultSize.width,
        defaultHeight: defaultSize.height,
        viewBoxWidth: viewBox.width,
        viewBoxHeight: viewBox.height,
        viewBoxX: viewBox.x,
        viewBoxY: viewBox.y,
        paths,
      };
    })
    .filter((asset) => asset.paths.length > 0);
}

export const SHAPE_LIBRARY: ShapeAsset[] = [
  ...createShapeAssets({
    category: "basic",
    prefix: "basic",
    modules: geometryModules,
    names: basicNames,
  }),
  ...createShapeAssets({
    category: "festival",
    prefix: "festival",
    modules: festivalModules,
    names: { ...festivalNames, ...festivalNameOverrides },
  }),
  ...createShapeAssets({
    category: "other",
    prefix: "other",
    modules: otherModules,
    names: otherNames,
  }),
];

export function getShapeAssetById(id: string) {
  return SHAPE_LIBRARY.find((asset) => asset.id === id) ?? null;
}

export function getShapePreviewColor() {
  return SVG_PREVIEW_COLOR;
}
