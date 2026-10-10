import { describe, expect, it } from "vitest";
import { artisanProfile, artisanProfilePath, getArtisanProfile } from "./artisanProfiles";

describe("artisan profile routing", () => {
  it("builds the public route for the showcased artisan", () => {
    expect(artisanProfilePath()).toBe("/artisans/meena-weaves");
  });

  it("resolves the showcased profile and safely rejects an unknown slug", () => {
    expect(getArtisanProfile("meena-weaves")?.name).toBe("Jackie Chan");
    expect(getArtisanProfile("unknown-maker")).toBeUndefined();
    expect(artisanProfile.location).toContain("Tamil Nadu");
  });
});
