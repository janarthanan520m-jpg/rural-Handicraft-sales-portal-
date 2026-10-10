import { describe, expect, it } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import Home from "./Home";
import ArtisanProfile from "./ArtisanProfile";

function setTestLocation(pathname: string) {
  Object.defineProperty(globalThis, "location", { configurable: true, value: { pathname, search: "", hash: "" } });
}

describe("artisan profile public navigation", () => {
  it("renders the Home maker navigation with the artisan profile path", () => {
    setTestLocation("/");
    const html = renderToString(<Home />);
    expect(html).toContain('href="/artisans/meena-weaves"');
    expect(html).toContain("Meet Jackie");
  });

  it("renders the artisan profile story and collection", () => {
    setTestLocation("/artisans/meena-weaves");
    const html = renderToString(<ArtisanProfile />);
    expect(html).toContain("Jackie Chan");
    expect(html).toContain("From the grove to the table.");
    expect(html).toContain("Palm-leaf market basket");
    expect(html).toContain("No published notes yet.");
    expect(html).toContain("Share your experience");
    expect(html).toContain('id="review-note"');
    expect(html).not.toContain("verified customer testimonial");
  });
});
