export type ReviewDraft = {
  name: string;
  rating: number;
  note: string;
};

export const emptyReviewDraft: ReviewDraft = { name: "", rating: 0, note: "" };

export function canSubmitReview(draft: ReviewDraft) {
  return draft.name.trim().length > 0 && draft.rating > 0 && draft.note.trim().length >= 20;
}
