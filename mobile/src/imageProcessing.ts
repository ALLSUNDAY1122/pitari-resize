import * as ImageManipulator from 'expo-image-manipulator';
import { File, Paths } from 'expo-file-system';
import { zipSync } from 'fflate';

import { OutputFormat, shrinkSize, Size } from './resize';

export type ConvertedImage = {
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

async function render(
  sourceUri: string,
  size: Size,
  format: OutputFormat,
  quality: number
): Promise<ConvertedImage> {
  const context = ImageManipulator.ImageManipulator.manipulate(sourceUri);
  context.resize({ width: size.width, height: size.height });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({
    compress: format === 'png' ? 1 : quality,
    format: SAVE_FORMATS[format]
  });
  const file = new File(saved.uri);
  return {
    uri: saved.uri,
    width: saved.width,
    height: saved.height,
    bytes: file.size ?? 0,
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
  let quality = 0.92;
  let latest = await render(sourceUri, currentSize, format, quality);

  for (let attempt = 0; attempt < 14 && latest.bytes > targetBytes; attempt += 1) {
    if (format !== 'png' && quality > 0.38) {
      quality = Math.max(0.35, quality - 0.1);
    } else {
      currentSize = shrinkSize(currentSize);
      quality = format === 'png' ? 1 : 0.72;
    }
    latest = await render(sourceUri, currentSize, format, quality);
  }

  return latest;
}

export async function createZip(results: ConvertedImage[]): Promise<string> {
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
