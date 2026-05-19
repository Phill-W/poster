import type { ImageAsset } from "../types";

type PresetImageConfig = {
  id: string;
  name: string;
  width: number;
  height: number;
  svg: string;
};

function toDataUrl(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function createPreset(config: PresetImageConfig): ImageAsset {
  const url = toDataUrl(config.svg);

  return {
    id: config.id,
    name: config.name,
    source: "preset",
    url,
    thumbnailUrl: url,
    width: config.width,
    height: config.height,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

export const PRESET_IMAGES: ImageAsset[] = [
  createPreset({
    id: "preset-sunset-poster",
    name: "日落海报",
    width: 900,
    height: 1200,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200">
      <defs>
        <linearGradient id="sky" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#5b8def"/>
          <stop offset="0.55" stop-color="#f7b267"/>
          <stop offset="1" stop-color="#f25f5c"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1200" fill="url(#sky)"/>
      <circle cx="450" cy="520" r="170" fill="#ffd166"/>
      <path d="M0 760 C180 690 250 880 430 790 C610 700 690 830 900 730 V1200 H0Z" fill="#16324f"/>
      <path d="M0 880 C210 815 310 980 500 900 C690 820 760 960 900 890 V1200 H0Z" fill="#0b1d33" opacity=".82"/>
    </svg>`,
  }),
  createPreset({
    id: "preset-product-desk",
    name: "产品展示",
    width: 1200,
    height: 900,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <rect width="1200" height="900" fill="#f5f7fb"/>
      <rect x="130" y="140" width="940" height="560" rx="36" fill="#ffffff" stroke="#d7e0ef" stroke-width="8"/>
      <rect x="210" y="220" width="450" height="320" rx="24" fill="#1f2937"/>
      <rect x="702" y="240" width="270" height="52" rx="26" fill="#1677ff"/>
      <rect x="702" y="335" width="330" height="32" rx="16" fill="#cbd5e1"/>
      <rect x="702" y="395" width="260" height="32" rx="16" fill="#dbe3ef"/>
      <rect x="702" y="455" width="300" height="32" rx="16" fill="#e7edf6"/>
      <circle cx="435" cy="380" r="92" fill="#7dd3fc"/>
      <path d="M370 405 L422 335 L505 455 H345Z" fill="#34d399"/>
    </svg>`,
  }),
  createPreset({
    id: "preset-cat-window",
    name: "窗边橘猫",
    width: 1024,
    height: 1024,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
      <rect width="1024" height="1024" fill="#dff5ff"/>
      <rect x="125" y="128" width="774" height="632" rx="42" fill="#ffffff" opacity=".72"/>
      <rect x="188" y="190" width="650" height="430" rx="30" fill="#9bdcff"/>
      <circle cx="732" cy="248" r="80" fill="#fff3b0"/>
      <path d="M196 560 C340 470 475 525 610 438 C720 367 796 392 838 420 V620 H196Z" fill="#7ccf91"/>
      <ellipse cx="510" cy="670" rx="190" ry="155" fill="#f59e0b"/>
      <circle cx="448" cy="545" r="92" fill="#fbbf24"/>
      <path d="M386 488 L420 398 L460 500Z" fill="#f59e0b"/>
      <path d="M500 500 L545 410 L570 520Z" fill="#f59e0b"/>
      <circle cx="425" cy="545" r="12" fill="#111827"/>
      <circle cx="488" cy="545" r="12" fill="#111827"/>
      <path d="M450 582 Q466 598 486 582" fill="none" stroke="#7c2d12" stroke-width="10" stroke-linecap="round"/>
      <path d="M654 675 C850 685 800 430 665 510" fill="none" stroke="#f59e0b" stroke-width="54" stroke-linecap="round"/>
    </svg>`,
  }),
  createPreset({
    id: "preset-flower-card",
    name: "花朵卡片",
    width: 900,
    height: 900,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900">
      <rect width="900" height="900" fill="#fff7ed"/>
      <circle cx="450" cy="450" r="310" fill="#fed7aa"/>
      <g transform="translate(450 420)">
        <ellipse rx="72" ry="150" fill="#fb7185" transform="rotate(0) translate(0 -120)"/>
        <ellipse rx="72" ry="150" fill="#f97316" transform="rotate(60) translate(0 -120)"/>
        <ellipse rx="72" ry="150" fill="#f43f5e" transform="rotate(120) translate(0 -120)"/>
        <ellipse rx="72" ry="150" fill="#fb7185" transform="rotate(180) translate(0 -120)"/>
        <ellipse rx="72" ry="150" fill="#f97316" transform="rotate(240) translate(0 -120)"/>
        <ellipse rx="72" ry="150" fill="#f43f5e" transform="rotate(300) translate(0 -120)"/>
        <circle r="74" fill="#facc15"/>
      </g>
      <path d="M450 530 C420 640 345 710 260 755" fill="none" stroke="#16a34a" stroke-width="26" stroke-linecap="round"/>
      <path d="M445 610 C560 590 620 660 660 760" fill="none" stroke="#22c55e" stroke-width="24" stroke-linecap="round"/>
    </svg>`,
  }),
  createPreset({
    id: "preset-neon-wave",
    name: "霓虹渐变",
    width: 1200,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop stop-color="#0f172a"/>
          <stop offset="1" stop-color="#111827"/>
        </linearGradient>
        <linearGradient id="wave" x1="0" x2="1">
          <stop stop-color="#22d3ee"/>
          <stop offset=".5" stop-color="#a78bfa"/>
          <stop offset="1" stop-color="#fb7185"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#bg)"/>
      <path d="M0 500 C210 310 360 650 580 470 C790 300 940 560 1200 360 V800 H0Z" fill="url(#wave)" opacity=".95"/>
      <path d="M0 610 C250 480 400 720 620 585 C830 455 980 680 1200 515" fill="none" stroke="#ffffff" stroke-opacity=".42" stroke-width="10"/>
      <circle cx="928" cy="194" r="88" fill="#22d3ee" opacity=".18"/>
      <circle cx="264" cy="220" r="122" fill="#fb7185" opacity=".16"/>
    </svg>`,
  }),
  createPreset({
    id: "preset-badge",
    name: "活动徽章",
    width: 900,
    height: 900,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900">
      <rect width="900" height="900" fill="#ecfeff"/>
      <circle cx="450" cy="450" r="292" fill="#0891b2"/>
      <circle cx="450" cy="450" r="228" fill="#ffffff"/>
      <path d="M450 202 L510 372 L690 372 L545 476 L602 648 L450 542 L298 648 L355 476 L210 372 L390 372Z" fill="#f59e0b"/>
      <circle cx="450" cy="450" r="92" fill="#fde68a"/>
    </svg>`,
  }),
];
