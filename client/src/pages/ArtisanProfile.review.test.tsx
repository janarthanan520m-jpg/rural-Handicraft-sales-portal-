// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ArtisanProfile from "./ArtisanProfile";

afterEach(() => cleanup());

describe("artisan review form interactions", () => {
  it("selects a star and keeps submission gated until the draft is complete", () => {
    render(<ArtisanProfile />);
    const submit = screen.getByRole("button", { name: /submit for review/i });
    expect((submit as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "4 stars" }));
    expect(screen.getByRole("button", { name: "4 stars" }).classList.contains("selected")).toBe(true);
    expect((submit as HTMLButtonElement).disabled).toBe(true);

    fireEvent.change(document.getElementById("review-name")!, { target: { value: "Ananya" } });
    fireEvent.change(document.getElementById("review-note")!, { target: { value: "This basket has become part of our everyday table." } });
    expect((submit as HTMLButtonElement).disabled).toBe(false);
  });

  it("shows confirmation after submission and can reset for another note", () => {
    render(<ArtisanProfile />);
    fireEvent.change(document.getElementById("review-name")!, { target: { value: "Ananya" } });
    fireEvent.click(screen.getByRole("button", { name: "5 stars" }));
    fireEvent.change(document.getElementById("review-note")!, { target: { value: "This basket has become part of our everyday table." } });
    fireEvent.click(screen.getByRole("button", { name: /submit for review/i }));

    expect(screen.getByText("Your note is ready for review.").textContent).toContain("Your note is ready for review.");
    fireEvent.click(screen.getByRole("button", { name: /write another note/i }));
    expect((screen.getByRole("button", { name: /submit for review/i }) as HTMLButtonElement).disabled).toBe(true);
    expect((document.getElementById("review-name")! as HTMLInputElement).value).toBe("");
  });
});
