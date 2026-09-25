// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Login from "./Login";

afterEach(() => { cleanup(); sessionStorage.clear(); });

describe("three-role login page", () => {
  it("shows the customer workspace by default and switches to artisan access", () => {
    render(<Login />);
    expect(screen.getByRole("button", { name: /Sign in as Customer/i })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Salesman \/ Artisan/i }));
    expect(screen.getByRole("button", { name: /Sign in as Salesman \/ Artisan/i })).toBeTruthy();
    expect((screen.getByLabelText("Email") as HTMLInputElement).value).toBe("demo-artisan@example.invalid");
  });

  it("reveals the administrator responsibilities when selected", () => {
    render(<Login />);
    fireEvent.click(screen.getByRole("button", { name: /Administrator/i }));
    expect(screen.getByText(/daily and monthly sales/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Sign in as Administrator/i })).toBeTruthy();
  });
});
