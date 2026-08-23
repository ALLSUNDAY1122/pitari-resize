import { File } from 'expo-file-system';
import { getRealPath, getVideoMetaData, Video } from 'react-native-compressor';

export type ConvertedVideo = {
  kind: 'video';
  uri: string;
  width: number;
  height: number;
  duration: number;
  bytes: number;
  filename: string;
};

type VideoMetadata = {
  duration?: number;
  width?: number;
  height?: number;
};

const MAX_COMPRESSION_ATTEMPTS = 4;

function maxDimensionForTarget(targetBytes?: number): number {
  if (!targetBytes || targetBytes >= 20 * 1024 * 1024) return 2160;
  if (targetBytes >= 10 * 1024 * 1024) return 1440;
  if (targetBytes >= 5 * 1024 * 1024) return 1080;
  if (targetBytes >= 2 * 1024 * 1024) return 720;
  return 480;
}

function overallProgress(attempt: number, progress: number): number {
  // Reserve the final few percent for checking the generated file size and,
  // when needed, retrying at a lower bitrate. This keeps the UI monotonic.
  const ranges = [
    [0, 0.8],
    [0.8, 0.92],
    [0.92, 0.98],
    [0.98, 0.995]
  ] as const;
  const [start, end] = ranges[attempt] ?? ranges[MAX_COMPRESSION_ATTEMPTS - 1]!;
  const normalized = Math.min(1, Math.max(0, progress));
  return start + (end - start) * normalized;
}

function targetBitrate(targetBytes: number, durationSeconds: number): number {
  const audioBitrate = 64_000;
  const safetyMargin = 0.78;
  return Math.max(50_000, Math.round(((targetBytes * 8) / durationSeconds - audioBitrate) * safetyMargin));
}

export async function compressVideo(
  sourceUri: string,
  filename: string,
  targetBytes?: number,
  onProgress?: (progress: number) => void
): Promise<ConvertedVideo> {
  const localUri = await getRealPath(sourceUri, 'video');
  const sourceMetadata = (await getVideoMetaData(localUri)) as VideoMetadata;
  const duration = Math.max(sourceMetadata.duration ?? 1, 1);
  const sourceBytes = new File(localUri).size ?? 0;

  // A capacity target means "at or below this size". Re-encoding a source that
  // already satisfies the target can make it larger or needlessly lower quality.
  if (targetBytes && sourceBytes > 0 && sourceBytes <= targetBytes) {
    onProgress?.(1);
    return {
      kind: 'video',
      uri: localUri,
      bytes: sourceBytes,
      width: sourceMetadata.width ?? 0,
      height: sourceMetadata.height ?? 0,
      duration,
      filename: `${filename.replace(/\.[^.]+$/, '')}_pitari.mp4`
    };
  }

  let maxSize = maxDimensionForTarget(targetBytes);
  let bitrate = targetBytes ? targetBitrate(targetBytes, duration) : 1_500_000;
  let lastProgress = 0;

  for (let attempt = 0; attempt < MAX_COMPRESSION_ATTEMPTS; attempt += 1) {
    const uri = await Video.compress(
      localUri,
      {
        compressionMethod: 'manual',
        maxSize,
        bitrate,
        minimumFileSizeForCompress: 0
      },
      (progress) => {
        lastProgress = Math.max(lastProgress, overallProgress(attempt, progress));
        onProgress?.(lastProgress);
      }
    );
    const bytes = new File(uri).size ?? 0;
    if (bytes <= 0) {
      throw new Error('変換後の動画容量を取得できませんでした。');
    }
    const metadata = (await getVideoMetaData(uri)) as VideoMetadata;
    if (!targetBytes || bytes <= targetBytes) {
      onProgress?.(1);
      return {
        kind: 'video',
        uri,
        bytes,
        width: metadata.width ?? sourceMetadata.width ?? 0,
        height: metadata.height ?? sourceMetadata.height ?? 0,
        duration: metadata.duration ?? duration,
        filename: `${filename.replace(/\.[^.]+$/, '')}_pitari.mp4`
      };
    }

    bitrate = Math.max(50_000, Math.round(bitrate * 0.55));
    maxSize = Math.max(240, Math.round(maxSize * 0.72));
  }

  throw new Error('指定容量に収まりませんでした。動画を短くするか、より大きい容量を選んでください。');
}
