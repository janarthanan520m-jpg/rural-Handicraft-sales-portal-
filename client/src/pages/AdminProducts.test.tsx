// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AdminProducts from "./AdminProducts";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); sessionStorage.clear(); });

describe("admin product imagery interactions", () => {
  it("uploads a selected image through the authenticated admin flow", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ token: "admin-token", user: { accountType: "admin" } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: 42, slug: "db-basket", nameEn: "DB basket", descriptionEn: "A stored basket", price: "900", stockQuantity: 4, image: null }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: 9, productId: 42, fileUrl: "/manus-storage/new-basket.webp" }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<AdminProducts />);
    fireEvent.change(screen.getByLabelText("Admin email"), { target: { value: "admin@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Admin sign in" }));
    expect(await screen.findByText("DB basket")).toBeTruthy();
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [new File(["bytes"], "basket.webp", { type: "image/webp" })] } });
    fireEvent.click(screen.getByRole("button", { name: "Save image" }));
    expect(await screen.findByText("Saved to product imagery")).toBeTruthy();
    expect(fetchMock).toHaveBeenLastCalledWith("/api/admin/products/db-basket/image", expect.objectContaining({ method: "POST", headers: expect.objectContaining({ Authorization: "Bearer admin-token" }) }));
  });

  it("loads DB-backed products after an admin session and removes a persisted image", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ token: "admin-token", user: { accountType: "admin" } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: 42, slug: "db-basket", nameEn: "DB basket", descriptionEn: "A stored basket", price: "900", stockQuantity: 4, image: { id: 8, fileUrl: "/manus-storage/db-basket.jpg", altText: "Stored basket" } }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<AdminProducts />);

    fireEvent.change(screen.getByLabelText("Admin email"), { target: { value: "admin@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Admin sign in" }));
    expect(await screen.findByText("Admin session active")).toBeTruthy();
    expect(await screen.findByText("DB basket")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Remove image for DB basket" }));
    expect(await screen.findByText("Placeholder restored")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith("/api/admin/products/db-basket/image/8", expect.objectContaining({ method: "DELETE", headers: { Authorization: "Bearer admin-token" } }));
  });
});
