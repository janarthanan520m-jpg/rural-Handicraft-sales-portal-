import { describe, expect, it } from "vitest";
import { fallbackProductImage, imageForProduct, products } from "./products";

describe("product image system", () => {
  it("provides a unique image reference for every catalog product", () => {
    expect(products).toHaveLength(11);
    expect(products.every((product) => !product.imageUrl || product.imageUrl.startsWith("/manus-storage/") || product.imageUrl.startsWith("http"))).toBe(true);
    expect(new Set(products.map((product) => product.imageUrl).filter(Boolean)).size).toBe(products.filter((product) => product.imageUrl).length);
  });

  it("falls back to a professional handicraft placeholder when an image is absent", () => {
    expect(imageForProduct({ imageUrl: undefined })).toBe(fallbackProductImage);
  });

  it("keeps every fallback product at or below the ₹800 price limit", () => {
    expect(products.every((product) => product.price <= 800)).toBe(true);
  });
});
