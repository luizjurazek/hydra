import type { Game } from "./sheetSchema";

export type DropPosition = "before" | "after";

/**
 * Which set of rows a game can be manually reordered within, in the default sort order:
 * the games sharing its status. Finished games, and any row carrying a play number in
 * column A, keep the order given by that number.
 */
export function reorderGroup(game: Game): string | null {
  if (game.status === "Played" || Number.isFinite(Number(game.count || "#"))) return null;
  return game.status;
}

/** Returns a copy of `games` with `id` moved right before or after `targetId`. */
export function moveGame(games: Game[], id: string, targetId: string, position: DropPosition): Game[] {
  const moved = games.find((g) => g.id === id);
  if (!moved || id === targetId) return games;
  const rest = games.filter((g) => g.id !== id);
  const targetIndex = rest.findIndex((g) => g.id === targetId);
  if (targetIndex === -1) return games;
  rest.splice(position === "after" ? targetIndex + 1 : targetIndex, 0, moved);
  return rest;
}
