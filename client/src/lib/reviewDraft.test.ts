import { describe, expect, it } from "vitest";
import { canSubmitReview, emptyReviewDraft } from "./reviewDraft";

describe("review draft interaction", () => {
  it("starts disabled until name, rating, and a substantial note are present", () => {
    expect(canSubmitReview(emptyReviewDraft)).toBe(false);
    expect(canSubmitReview({ name: "Ananya", rating: 0, note: "A thoughtful note about this basket." })).toBe(false);
    expect(canSubmitReview({ name: "Ananya", rating: 5, note: "Too short" })).toBe(false);
    expect(canSubmitReview({ name: "Ananya", rating: 5, note: "This basket has become part of our everyday table." })).toBe(true);
  });

  it("provides a clean reset state for writing another note", () => {
    expect(emptyReviewDraft).toEqual({ name: "", rating: 0, note: "" });
  });
});
