export type ResizeMode = 'use' | 'capacity' | 'custom';
export type OutputFormat = 'jpeg' | 'png' | 'webp';

export type Size = {
  width: number;
  height: number;
};

export type Preset = {
  id: string;
  label: string;
  detail: string;
  width?: number;
  height?: number;
  longestEdge?: number;
};

export const PRESETS: Preset[] = [
  { id: 'market', label: '🛍️ フリマ', detail: '1200 × 1200', width: 1200, height: 1200 },
  { id: 'instagram', label: '📷 Instagram', detail: '1080 × 1350', width: 1080, height: 1350 },
  { id: 'x', label: 'X', detail: '1600 × 900', width: 1600, height: 900 },
  { id: 'mail', label: '✉️ メール', detail: '長辺 1280px', longestEdge: 1280 },
  { id: 'gmail', label: '📧 Gmail', detail: '長辺 1600px', longestEdge: 1600 },
  { id: 'line', label: '💬 LINE', detail: '長辺 1280px', longestEdge: 1280 }
];

export function fitWithin(original: Size, box: Size): Size {
  const scale = Math.min(box.width / original.width, box.height / original.height, 1);
  return {
    width: Math.max(1, Math.round(original.width * scale)),
    height: Math.max(1, Math.round(original.height * scale))
  };
}

export function fitLongestEdge(original: Size, longestEdge: number): Size {
  if (Math.max(original.width, original.height) <= longestEdge) {
    return original;
  }
  const scale = longestEdge / Math.max(original.width, original.height);
  return {
    width: Math.max(1, Math.round(original.width * scale)),
    height: Math.max(1, Math.round(original.height * scale))
  };
}

export function dimensionsForPreset(original: Size, preset: Preset): Size {
  if (preset.longestEdge) {
    return fitLongestEdge(original, preset.longestEdge);
  }
  if (!preset.width || !preset.height) {
    return original;
  }
  return fitWithin(original, { width: preset.width, height: preset.height });
}

export function dimensionsForCustom(
  original: Size,
  width: number,
  height: number,
  keepRatio: boolean
): Size {
  if (keepRatio) {
    return fitWithin(original, { width, height });
  }
  return { width, height };
}

export function isValidCustomSize(width: number, height: number): boolean {
  return (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    width >= 32 &&
    width <= 8000 &&
    height >= 32 &&
    height <= 8000
  );
}

export function shrinkSize(size: Size, factor = 0.85): Size {
  return {
    width: Math.max(32, Math.round(size.width * factor)),
    height: Math.max(32, Math.round(size.height * factor))
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
