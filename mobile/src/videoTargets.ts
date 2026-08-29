export const VIDEO_TARGETS = [
  1000,
  2000,
  5000,
  10_000,
  25_000,
  50_000,
  100_000,
  250_000,
  500_000,
  1_000_000
] as const;

export function suggestedVideoTargetKB(sourceBytes: number): number {
  if (sourceBytes <= 0) return 100_000;
  const halfSourceKB = sourceBytes / 1024 / 2;
  return VIDEO_TARGETS.filter((value) => value <= halfSourceKB).at(-1) ?? VIDEO_TARGETS[0];
}

export function targetLabel(valueKB: number): string {
  if (valueKB >= 1_000_000) return `${valueKB / 1_000_000}GB以下`;
  if (valueKB >= 1000) return `${valueKB / 1000}MB以下`;
  return `${valueKB}KB以下`;
}
