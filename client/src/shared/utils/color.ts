const HEX_COLOR_REG = /^#?[0-9a-fA-F]{6}$/;

export function normalizeHexColor(value: string) {
  const trimmed = value.trim();

  if (!HEX_COLOR_REG.test(trimmed)) {
    return null;
  }

  return trimmed.startsWith("#")
    ? trimmed.toLowerCase()
    : `#${trimmed.toLowerCase()}`;
}

export function isHexColor(value: string) {
  return normalizeHexColor(value) !== null;
}
