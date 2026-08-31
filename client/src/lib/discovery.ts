export type DiscoveryPiece = {
  name: string;
  detail: string;
  craft: string;
};

export function filterCraftPieces<T extends DiscoveryPiece>(pieces: T[], query: string, craftFilter: string) {
  const normalizedQuery = query.trim().toLowerCase();
  return pieces.filter((piece) => {
    const matchesFilter = craftFilter === "All crafts" || piece.craft === craftFilter;
    const searchable = `${piece.name} ${piece.detail} ${piece.craft}`.toLowerCase();
    return matchesFilter && searchable.includes(normalizedQuery);
  });
}
