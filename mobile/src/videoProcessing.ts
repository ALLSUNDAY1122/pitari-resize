import { File, Paths } from 'expo-file-system';
import { getRealPath, getVideoMetaData, Video } from 'react-native-compressor';
import { compressionPlan, minimumFreeDiskBytes } from './videoCompressionPlan';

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

function progressInAttempt(attempt: number, fraction: number): number {
  const spans = [[0, 0.74], [0.74, 0.9], [0.9, 0.99]] as const;
  const [start, end] = spans[attempt] ?? spans[2]!;
  const normalized = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0;
  return start + (end - start) * normalized;
}

function discardFailedOutput(uri: string | undefined, sourceUri: string, localUri: string): void {
  // The library may return the original URI if it skipped compression; never delete it.
  if (!uri || uri === sourceUri || uri === localUri) return;
  try {
    const output = new File(uri);
    if (output.exists) output.delete();
  } catch {
    // The next encode can proceed even if the temporary file has already gone.
  }
}

export async function compressVideo(
  sourceUri: string,
  filename: string,
  targetBytes?: number,
  onProgress?: (progress: number) => void,
  sourceSizeHint?: number
): Promise<ConvertedVideo> {
  let localUri: string;
  try {
    localUri = await getRealPath(sourceUri, 'video');
  } catch {
    throw new Error('動画ファイルを開けませんでした。iCloudから端末へ動画をダウンロードして、再度選択してください。');
  }

  let sourceMetadata: VideoMetadata;
  try {
    sourceMetadata = (await getVideoMetaData(localUri)) as VideoMetadata;
  } catch {
    throw new Error('動画の長さや形式を読み取れませんでした。端末に動画を保存してから再度選択してください。');
  }
  const duration = Math.max(sourceMetadata.duration ?? 1, 1);
  let actualSize = 0;
  try { actualSize = new File(localUri).size ?? 0; } catch { /* Some iOS assets do not expose file size. */ }
  const sourceBytes = actualSize || sourceSizeHint || 0;
  const outputName = `${filename.replace(/\.[^.]+$/, '')}_pitari.mp4`;

  if (targetBytes && sourceBytes > 0 && sourceBytes <= targetBytes) {
    onProgress?.(1);
    return {
      kind: 'video', uri: localUri, bytes: sourceBytes,
      width: sourceMetadata.width ?? 0,
      height: sourceMetadata.height ?? 0,
      duration,
      filename: outputName
    };
  }

  // Native AVAssetExportSession requires room for temporary output. Check this
  // before attempting repeated exports; do not load video bytes into JS memory.
  const available = Paths.availableDiskSpace;
  if (available > 0 && available < minimumFreeDiskBytes(sourceBytes, targetBytes)) {
    throw new Error('端末の空き容量が不足しています。不要なファイルを削除し、空き容量を確保してからやり直してください。');
  }

  const attempts = compressionPlan(sourceBytes, duration, targetBytes);
  let lastProgress = 0;
  let lastFailure: string | null = null;
  let backgroundTaskActive = false;

  try {
    try {
      await Video.activateBackgroundTask();
      backgroundTaskActive = true;
    } catch {
      // Foreground encoding remains available if background time cannot be reserved.
    }

    for (const [attempt, settings] of attempts.entries()) {
      let outputUri: string | undefined;
      try {
        outputUri = await Video.compress(
          localUri,
          {
            compressionMethod: 'manual',
            maxSize: settings.maxSize,
            bitrate: settings.bitrate,
            minimumFileSizeForCompress: 0
          },
          (progress) => {
            lastProgress = Math.max(lastProgress, progressInAttempt(attempt, progress));
            onProgress?.(lastProgress);
          }
        );
        const bytes = new File(outputUri).size ?? 0;
        if (bytes <= 0) throw new Error('圧縮後の動画の容量を確認できませんでした。');

        if (!targetBytes || bytes <= targetBytes) {
          let metadata: VideoMetadata = {};
          try { metadata = (await getVideoMetaData(outputUri)) as VideoMetadata; }
          catch { /* The encoded file exists: keep the original dimensions as fallback. */ }
          onProgress?.(1);
          return {
            kind: 'video',
            uri: outputUri,
            bytes,
            width: metadata.width ?? sourceMetadata.width ?? 0,
            height: metadata.height ?? sourceMetadata.height ?? 0,
            duration: metadata.duration ?? duration,
            filename: outputName
          };
        }
        lastFailure = '指定容量に収まりませんでした。';
      } catch {
        // AVFoundation can fail under pressure on a single large encode. Retry
        // with lower dimensions and bitrate, rather than immediately terminating.
        lastFailure = '動画の圧縮処理が途中で停止しました。';
      }
      discardFailedOutput(outputUri, sourceUri, localUri);
    }
  } finally {
    if (backgroundTaskActive) {
      try { await Video.deactivateBackgroundTask(); } catch { /* best-effort */ }
    }
  }

  if (lastFailure === '指定容量に収まりませんでした。') {
    throw new Error('指定容量に収まりませんでした。より大きい容量を選ぶか、動画を短くして再度お試しください。');
  }
  throw new Error('大容量動画の圧縮が完了しませんでした。端末の空き容量を確保し、アプリを画面に表示したまま、容量を大きくして再度お試しください。');
}
