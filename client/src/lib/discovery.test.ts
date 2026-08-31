import { describe, expect, it } from "vitest";
import { filterCraftPieces, type DiscoveryPiece } from "./discovery";

const pieces: DiscoveryPiece[] = [
  { name: "Palm-leaf basket", detail: "Karaikudi · woven by hand", craft: "Weaving" },
  { name: "Indigo clay tumbler", detail: "Manamadurai · fired in small batches", craft: "Pottery" },
  { name: "Kalamkari wall hanging", detail: "Srikalahasti · natural dyes", craft: "Textiles" },
];

describe("craft discovery filters", () => {
  it("matches names, details, and craft labels case-insensitively", () => {
    expect(filterCraftPieces(pieces, "KARAIKUDI", "All crafts")).toHaveLength(1);
    expect(filterCraftPieces(pieces, "clay", "All crafts")).toEqual([pieces[1]]);
  });

  it("narrows results by craft and returns an empty state when nothing matches", () => {
    expect(filterCraftPieces(pieces, "", "Textiles")).toEqual([pieces[2]]);
    expect(filterCraftPieces(pieces, "wood", "All crafts")).toEqual([]);
  });
});
