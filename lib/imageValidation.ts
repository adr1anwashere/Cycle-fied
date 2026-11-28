import {
  ALLOWED_IMAGE_MIME_TYPES,
  type AllowedImageMimeType,
  MAX_IMAGE_BYTES,
} from "./config";
import { ApiError } from "./errors";

/**
 * Inspects file magic numbers (leading bytes) to determine the real image type.
 * Prevents spoofed uploads such as a text file renamed to .jpg.
 */
export function detectImageMimeType(
  bytes: Uint8Array
): AllowedImageMimeType | null {
  if (bytes.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: "RIFF" .... "WEBP"
  const isRiff =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46;
  const isWebp =
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  if (isRiff && isWebp) {
    return "image/webp";
  }

  return null;
}

/**
 * Validates size, declared MIME type, and actual magic-number bytes on the server.
 */
export function validateImageUpload(
  bytes: Uint8Array,
  declaredMimeType: string
): AllowedImageMimeType {
  if (bytes.length === 0) {
    throw new ApiError("INVALID_IMAGE", "No image data was received.");
  }

  if (bytes.length > MAX_IMAGE_BYTES) {
    throw new ApiError(
      "INVALID_IMAGE",
      "That photo is too large. Please use a photo under 3 MB."
    );
  }

  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      declaredMimeType as AllowedImageMimeType
    )
  ) {
    throw new ApiError(
      "INVALID_IMAGE",
      "Please upload a JPEG, PNG, or WebP photo."
    );
  }

  const detected = detectImageMimeType(bytes);
  if (!detected) {
    throw new ApiError(
      "INVALID_IMAGE",
      "The file does not appear to be a valid JPEG, PNG, or WebP image."
    );
  }

  return detected;
}
