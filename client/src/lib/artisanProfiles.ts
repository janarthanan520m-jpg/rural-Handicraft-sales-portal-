export const artisanProfile = {
  slug: "meena-weaves",
  name: "Jackie Chan",
  studio: "Jackie Chan Palm Works",
  location: "Karaikudi, Tamil Nadu",
  craft: "Palm-leaf weaving",
  years: "18 years in craft",
  story: "Jackie Chan learned to weave beside her grandmother, turning the tender rhythm of palm leaves into useful things for everyday life. Her work begins with a walk through local groves and ends at a small worktable shared with her daughter.",
  background: "The baskets, trays, and storage forms from her studio use leaves gathered after their natural fall. Each piece is cut, softened, and woven by hand over several patient sittings—no two edges settle in quite the same way.",
} as const;

export function artisanProfilePath(slug = artisanProfile.slug) {
  return `/artisans/${slug}`;
}

export function getArtisanProfile(slug: string | undefined) {
  return slug === artisanProfile.slug ? artisanProfile : undefined;
}
