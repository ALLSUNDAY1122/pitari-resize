import * as ImageManipulator from 'expo-image-manipulator';
import { File, Paths } from 'expo-file-system';
import { zipSync } from 'fflate';

import { OutputFormat, shrinkSize, Size } from './resize';

export type ConvertedImage = {
  kind: 'image';
  uri: string;
  width: number;
  height: number;
  bytes: number;
  filename: string;
  format: OutputFormat;
};

const SAVE_FORMATS: Record<OutputFormat, ImageManipulator.SaveFormat> = {
  jpeg: ImageManipulator.SaveFormat.JPEG,
  png: ImageManipulator.SaveFormat.PNG,
  webp: ImageManipulator.SaveFormat.WEBP
};

const EXTENSIONS: Record<OutputFormat, string> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp'
};

const MIN_QUALITY = 0.05;
const MAX_RENDER_ATTEMPTS = 28;

async function render(
  sourceUri: string,
  size: Size,
  format: OutputFormat,
  quality: number
): Promise<ConvertedImage> {
  // `manipulateAsync` performs the resize and encoding in one native operation.
  // It is retained here because it reliably returns the encoded file's dimensions
  // and byte size on iOS, which are required to guarantee a capacity limit.
  const saved = await ImageManipulator.manipulateAsync(
    sourceUri,
    [{ resize: { width: size.width, height: size.height } }],
    {
    compress: format === 'png' ? 1 : quality,
    format: SAVE_FORMATS[format]
    }
  );
  const file = new File(saved.uri);
  const bytes = file.size ?? 0;

  if (saved.width !== size.width || saved.height !== size.height) {
    throw new Error('画像のリサイズ結果を確認できませんでした。もう一度お試しください。');
  }
  if (bytes <= 0) {
    throw new Error('変換後のファイルサイズを取得できませんでした。');
  }

  return {
    kind: 'image',
    uri: saved.uri,
    width: saved.width,
    height: saved.height,
    bytes,
    filename: `pitari_${Date.now()}.${EXTENSIONS[format]}`,
    format
  };
}

export async function convertImage(
  sourceUri: string,
  size: Size,
  format: OutputFormat,
  targetBytes?: number
): Promise<ConvertedImage> {
  if (!targetBytes) {
    return render(sourceUri, size, format, 0.9);
  }

  let currentSize = size;
  let renderAttempts = 0;

  while (renderAttempts < MAX_RENDER_ATTEMPTS) {
    if (format === 'png') {
      const candidate = await render(sourceUri, currentSize, format, 1);
      renderAttempts += 1;
      if (candidate.bytes <= targetBytes) return candidate;
      currentSize = nextSmallerSize(currentSize, candidate.bytes, targetBytes);
      continue;
    }

    // Find the highest quality that is within the requested size at this resolution.
    let lowerQuality = MIN_QUALITY;
    let upperQuality = 0.9;
    let best: ConvertedImage | undefined;

    for (let step = 0; step < 6 && renderAttempts < MAX_RENDER_ATTEMPTS; step += 1) {
      const quality = step === 0 ? upperQuality : (lowerQuality + upperQuality) / 2;
      const candidate = await render(sourceUri, currentSize, format, quality);
      renderAttempts += 1;

      if (candidate.bytes <= targetBytes) {
        if (step === 0) return candidate;
        best = candidate;
        lowerQuality = quality;
      } else {
        upperQuality = quality;
      }
    }

    if (best) return best;

    const smallestCandidate = await render(sourceUri, currentSize, format, MIN_QUALITY);
    renderAttempts += 1;
    if (smallestCandidate.bytes <= targetBytes) return smallestCandidate;
    currentSize = nextSmallerSize(currentSize, smallestCandidate.bytes, targetBytes);
  }

  throw new Error('指定容量まで小さくできませんでした。JPEGまたはWEBPでお試しください。');
}

function nextSmallerSize(size: Size, currentBytes: number, targetBytes: number): Size {
  if (size.width <= 32 || size.height <= 32) {
    throw new Error('指定容量まで小さくできませんでした。');
  }

  // Pixel count and encoded file size are roughly proportional. Leave a margin
  // so repeated work is avoided for photographs with dense detail or text.
  const factor = Math.max(0.35, Math.min(0.85, Math.sqrt(targetBytes / currentBytes) * 0.92));
  const smaller = shrinkSize(size, factor);
  if (smaller.width === size.width && smaller.height === size.height) {
    throw new Error('指定容量まで小さくできませんでした。');
  }
  return smaller;
}

export async function createZip(results: Array<Pick<ConvertedImage, 'uri' | 'filename'>>): Promise<string> {
  const entries: Record<string, Uint8Array> = {};
  for (let index = 0; index < results.length; index += 1) {
    const result = results[index];
    if (!result) continue;
    const bytes = await new File(result.uri).bytes();
    entries[`${String(index + 1).padStart(2, '0')}_${result.filename}`] = bytes;
  }
  const output = new File(Paths.cache, `pitari_resize_${Date.now()}.zip`);
  output.create({ overwrite: true });
  output.write(zipSync(entries, { level: 0 }));
  return output.uri;
}
