function linearChannel(value: number): number {
  const channel = value / 255;
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance(color: string): number {
  const hex = normalizeHex(color);
  const red = linearChannel(parseInt(hex.slice(1, 3), 16));
  const green = linearChannel(parseInt(hex.slice(3, 5), 16));
  const blue = linearChannel(parseInt(hex.slice(5, 7), 16));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function normalizeHex(color: string): string {
  const hex = color.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error(`Expected a 6-digit hex color, received ${color}`);
  }
  return `#${hex.toUpperCase()}`;
}

/** WCAG relative contrast. Order of the two colors does not matter. */
export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}
