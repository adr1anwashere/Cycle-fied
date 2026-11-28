import { describe, expect, it } from "vitest";
import { MAX_IMAGE_BYTES } from "../config";
import { ApiError } from "../errors";
import { detectImageMimeType, validateImageUpload } from "../imageValidation";

const JPEG_HEADER = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
const PNG_HEADER = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const WEBP_HEADER = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
]);

describe("imageValidation", () => {
  it("detects JPEG, PNG, and WebP magic bytes", () => {
    expect(detectImageMimeType(JPEG_HEADER)).toBe("image/jpeg");
    expect(detectImageMimeType(PNG_HEADER)).toBe("image/png");
    expect(detectImageMimeType(WEBP_HEADER)).toBe("image/webp");
  });

  it("rejects empty files with 400 INVALID_IMAGE", () => {
    expect(() => validateImageUpload(new Uint8Array(0), "image/jpeg")).toThrowError(
      ApiError
    );
  });

  it("rejects oversized files", () => {
    const big = new Uint8Array(MAX_IMAGE_BYTES + 1);
    big.set(JPEG_HEADER, 0);
    expect(() => validateImageUpload(big, "image/jpeg")).toThrowError(ApiError);
  });

  it("rejects spoofed text file renamed to .jpg", () => {
    const textBytes = new TextEncoder().encode("not actually a jpeg image");
    expect(() => validateImageUpload(textBytes, "image/jpeg")).toThrowError(
      ApiError
    );
  });
});
