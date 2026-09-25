// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { addToLocalCart, getLocalCart, getSavedPieces, setLocalCart, toggleSavedPiece } from "./session";

afterEach(() => localStorage.clear());

describe("local basket helpers", () => {
  it("merges repeated product additions and preserves separate pieces", () => {
    addToLocalCart("palm-leaf-market-basket");
    addToLocalCart("palm-leaf-market-basket", 2);
    addToLocalCart("indigo-clay-tumbler");
    expect(getLocalCart()).toEqual([{ slug: "palm-leaf-market-basket", quantity: 3 }, { slug: "indigo-clay-tumbler", quantity: 1 }]);
  });

  it("can replace the local basket before a server sync", () => {
    setLocalCart([{ slug: "tabletop-bread-tray", quantity: 2 }]);
    expect(getLocalCart()).toEqual([{ slug: "tabletop-bread-tray", quantity: 2 }]);
  });

  it("toggles saved pieces without losing other saved items", () => {
    toggleSavedPiece("palm-leaf-market-basket");
    toggleSavedPiece("indigo-clay-tumbler");
    expect(getSavedPieces()).toEqual(["palm-leaf-market-basket", "indigo-clay-tumbler"]);
    toggleSavedPiece("palm-leaf-market-basket");
    expect(getSavedPieces()).toEqual(["indigo-clay-tumbler"]);
  });
});
