/**
 * Client-side image resizer for phone & desktop photos.
 *
 * Resizes images to at most 1024 px on the longest side as JPEG (~0.8 quality)
 * and respects EXIF orientation so portrait phone photos don't arrive sideways.
 */

export const CLIENT_MAX_DIMENSION = 1024;
export const CLIENT_JPEG_QUALITY = 0.8;

export interface TargetDimensions {
  width: number;
  height: number;
}

export function computeTargetDimensions(
  width: number,
  height: number,
  maxSide: number = CLIENT_MAX_DIMENSION
): TargetDimensions {
  if (width <= 0 || height <= 0) {
    throw new Error("Image dimensions must be positive numbers.");
  }

  const longest = Math.max(width, height);
  if (longest <= maxSide) {
    return { width, height };
  }

  const scale = maxSide / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/**
 * Reads EXIF Orientation tag (1..8) from a JPEG buffer as a fallback for
 * browsers that do not apply `createImageBitmap(..., { imageOrientation })`.
 */
export function readJpegExifOrientation(buffer: ArrayBuffer): number {
  const view = new DataView(buffer);
  if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) {
    return 1;
  }

  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset, false);
    offset += 2;

    if (marker === 0xffe1) {
      // APP1 EXIF header
      if (offset + 8 > view.byteLength) return 1;
      const exifHeader = view.getUint32(offset + 2, false);
      if (exifHeader !== 0x45786966) return 1; // "Exif"

      const tiffStart = offset + 8;
      if (tiffStart + 8 > view.byteLength) return 1;
      const littleEndian = view.getUint16(tiffStart, false) === 0x4949;
      const ifdOffset = view.getUint32(tiffStart + 4, littleEndian);
      const dirStart = tiffStart + ifdOffset;
      if (dirStart + 2 > view.byteLength) return 1;

      const entries = view.getUint16(dirStart, littleEndian);
      for (let i = 0; i < entries; i++) {
        const entryOffset = dirStart + 2 + i * 12;
        if (entryOffset + 12 > view.byteLength) break;
        if (view.getUint16(entryOffset, littleEndian) === 0x0112) {
          return view.getUint16(entryOffset + 8, littleEndian);
        }
      }
      return 1;
    }

    if ((marker & 0xff00) !== 0xff00) break;
    const segmentLength = view.getUint16(offset, false);
    if (segmentLength < 2) break;
    offset += segmentLength;
  }

  return 1;
}

export interface ResizedImageResult {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

function drawWithExifFallback(
  img: HTMLImageElement,
  orientation: number
): HTMLCanvasElement {
  const swapAxes = orientation >= 5 && orientation <= 8;
  const srcWidth = swapAxes ? img.naturalHeight : img.naturalWidth;
  const srcHeight = swapAxes ? img.naturalWidth : img.naturalHeight;
  const { width, height } = computeTargetDimensions(srcWidth, srcHeight);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }

  const drawWidth = swapAxes ? height : width;
  const drawHeight = swapAxes ? width : height;

  switch (orientation) {
    case 2:
      ctx.transform(-1, 0, 0, 1, width, 0);
      break;
    case 3:
      ctx.transform(-1, 0, 0, -1, width, height);
      break;
    case 4:
      ctx.transform(1, 0, 0, -1, 0, height);
      break;
    case 5:
      ctx.transform(0, 1, 1, 0, 0, 0);
      break;
    case 6:
      ctx.transform(0, 1, -1, 0, width, 0);
      break;
    case 7:
      ctx.transform(0, -1, -1, 0, width, height);
      break;
    case 8:
      ctx.transform(0, -1, 1, 0, 0, height);
      break;
    default:
      break;
  }

  ctx.drawImage(img, 0, 0, drawWidth, drawHeight);
  return canvas;
}

function canvasToJpegBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Could not encode resized JPEG image."));
        }
      },
      "image/jpeg",
      CLIENT_JPEG_QUALITY
    );
  });
}

export async function resizeImageForUpload(
  file: File
): Promise<ResizedImageResult> {
  // Prefer createImageBitmap with imageOrientation: "from-image" (handles EXIF natively).
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      try {
        const { width, height } = computeTargetDimensions(
          bitmap.width,
          bitmap.height
        );
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Could not initialize 2D canvas context.");
        }
        ctx.drawImage(bitmap, 0, 0, width, height);
        const blob = await canvasToJpegBlob(canvas);
        return {
          blob,
          previewUrl: URL.createObjectURL(blob),
          width,
          height,
        };
      } finally {
        bitmap.close();
      }
    } catch {
      // Fall through to HTMLImageElement + manual EXIF fallback.
    }
  }

  const buffer = await file.arrayBuffer();
  const orientation = readJpegExifOrientation(buffer);
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not load selected image."));
      image.src = objectUrl;
    });

    const canvas = drawWithExifFallback(img, orientation);
    const blob = await canvasToJpegBlob(canvas);
    return {
      blob,
      previewUrl: URL.createObjectURL(blob),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
