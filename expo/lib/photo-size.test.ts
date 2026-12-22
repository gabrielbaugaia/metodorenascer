import { describe, expect, test } from "bun:test";

import { fitsUpload, MAX_PHOTO_CHARS, resizeTarget } from "./photo-size";

describe("foto para envio", () => {
  test("foto de câmera (12 MP) é reduzida pela borda maior, mantendo a proporção", () => {
    expect(resizeTarget(4032, 3024)).toEqual({ width: 1280 });
    expect(resizeTarget(3024, 4032)).toEqual({ height: 1280 });
  });
  test("foto já pequena não é ampliada", () => {
    expect(resizeTarget(1280, 960)).toBeNull();
    expect(resizeTarget(800, 600)).toBeNull();
    expect(resizeTarget(0, 0)).toBeNull();
  });
  test("só passa o que cabe em um envio de 1 MB", () => {
    expect(fitsUpload(300_000)).toBe(true);
    expect(fitsUpload(MAX_PHOTO_CHARS)).toBe(true);
    expect(fitsUpload(MAX_PHOTO_CHARS + 1)).toBe(false);
    expect(fitsUpload(2_500_000)).toBe(false);
    expect(fitsUpload(0)).toBe(false);
    expect(MAX_PHOTO_CHARS).toBeLessThan(1 << 20);
  });
});
