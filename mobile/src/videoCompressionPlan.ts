const MiB = 1024 * 1024;
const LARGE_VIDEO_BYTES = 500 * MiB;
const VERY_LARGE_VIDEO_BYTES = 1024 * MiB;

export type VideoCompressionAttempt = {
  maxSize: number;
  bitrate: number;
};

/** Lower the peak native encoder load before starting work on large videos. */
export function compressionPlan(
  sourceBytes: number,
  durationSeconds: number,
  targetBytes?: number
): VideoCompressionAttempt[] {
  const duration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 1;
  const requestedMaxDimension = !targetBytes || targetBytes >= 20 * MiB ? 2160
    : targetBytes >= 10 * MiB ? 1440
    : targetBytes >= 5 * MiB ? 1080
    : targetBytes >= 2 * MiB ? 720 : 480;
  const largeCap = sourceBytes >= VERY_LARGE_VIDEO_BYTES ? 720
    : sourceBytes >= LARGE_VIDEO_BYTES ? 1080 : 2160;
  const size = Math.min(requestedMaxDimension, largeCap);

  // Keep headroom for audio and container overhead; cap 500MB+ uploads at
  // rates appropriate for a mobile encoder instead of re-encoding 4K at source bitrate.
  const budgetBitrate = targetBytes
    ? Math.max(100_000, Math.floor(((targetBytes * 8) / duration - 96_000) * 0.74))
    : 1_500_000;
  const bitrateCap = sourceBytes >= VERY_LARGE_VIDEO_BYTES ? 1_800_000
    : sourceBytes >= LARGE_VIDEO_BYTES ? 2_500_000 : 6_000_000;
  const initialBitrate = Math.max(100_000, Math.min(bitrateCap, budgetBitrate));
  return [
    { maxSize: size, bitrate: initialBitrate },
    { maxSize: Math.max(360, Math.floor(size * 0.75)), bitrate: Math.max(100_000, Math.floor(initialBitrate * 0.62)) },
    { maxSize: Math.max(240, Math.floor(size * 0.55)), bitrate: Math.max(100_000, Math.floor(initialBitrate * 0.40)) }
  ];
}

/** Allow output + working files without demanding multiple copies of the entire source. */
export function minimumFreeDiskBytes(sourceBytes: number, targetBytes?: number): number {
  const intendedOutput = targetBytes && targetBytes > 0
    ? Math.min(targetBytes, sourceBytes || targetBytes)
    : Math.min(sourceBytes || 250 * MiB, 500 * MiB);
  return Math.max(300 * MiB, Math.ceil(intendedOutput * 1.5) + 150 * MiB);
}
