import { describe, expect, it } from "vitest";
import { computeTargetDimensions, readJpegExifOrientation } from "../resizeImage";

describe("computeTargetDimensions", () => {
  it("keeps small images at their original dimensions", () => {
    expect(computeTargetDimensions(800, 600)).toEqual({ width: 800, height: 600 });
  });

  it("scales landscape images down to 1024px longest side", () => {
    expect(computeTargetDimensions(4032, 3024)).toEqual({
      width: 1024,
      height: 768,
    });
  });

  it("scales portrait images down to 1024px longest side", () => {
    expect(computeTargetDimensions(3024, 4032)).toEqual({
      width: 768,
      height: 1024,
    });
  });
});

describe("readJpegExifOrientation", () => {
  it("returns 1 for non-JPEG buffers", () => {
    const buf = new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer;
    expect(readJpegExifOrientation(buf)).toBe(1);
  });

  it("reads orientation 6 from a minimal JPEG EXIF APP1 header", () => {
    // Minimal JPEG SOI + APP1 ("Exif\0\0") + little-endian TIFF + 1 IFD entry (0x0112 = 6)
    const bytes = new Uint8Array([
      0xff, 0xd8, // SOI
      0xff, 0xe1, // APP1
      0x00, 0x20, // length
      0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
      0x49, 0x49, 0x2a, 0x00, // TIFF LE
      0x08, 0x00, 0x00, 0x00, // IFD offset 8
      0x01, 0x00, // 1 entry
      0x12, 0x01, // tag 0x0112 (Orientation)
      0x03, 0x00, // SHORT
      0x01, 0x00, 0x00, 0x00, // count 1
      0x06, 0x00, 0x00, 0x00, // value 6
    ]);
    expect(readJpegExifOrientation(bytes.buffer)).toBe(6);
  });
});
