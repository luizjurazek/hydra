"use client";

import { Modal } from "@/components/ui/Modal";
import type { Game } from "@/lib/sheetSchema";
import { parseHours } from "@/lib/stats";
import { statusColor, statusLabel } from "@/lib/statusStyles";

export interface GameSelection {
  title: string;
  games: Game[];
  /** Ordering of the list; alphabetical when omitted. */
  sortBy?: "hours" | "nota";
}

interface GameListModalProps {
  selection: GameSelection | null;
  onClose: () => void;
}

function sortGames({ games, sortBy }: GameSelection): Game[] {
  const score = (game: Game) => {
    if (sortBy === "hours") return parseHours(game.tempoDeJogo) ?? 0;
    if (sortBy === "nota") return Number(game.nota) || 0;
    return 0;
  };
  return [...games].sort((a, b) => score(b) - score(a) || a.title.localeCompare(b.title, "pt-BR"));
}

export function GameListModal({ selection, onClose }: GameListModalProps) {
  return (
    <Modal open={selection !== null} onClose={onClose} title={selection?.title ?? ""}>
      {selection && (
        <>
          <p className="mb-3 text-xs text-foreground-secondary">
            {selection.games.length} {selection.games.length === 1 ? "jogo" : "jogos"}
          </p>
          <ul className="flex flex-col divide-y divide-border">
            {sortGames(selection).map((game) => (
              <li key={game.id} className="flex items-center gap-3 py-2">
                {game.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={game.image} alt="" className="h-14 w-10 shrink-0 rounded-md object-cover" loading="lazy" />
                ) : (
                  <span className="h-14 w-10 shrink-0 rounded-md bg-white/5" />
                )}

                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-foreground">{game.title}</span>
                  <span className="truncate text-xs text-foreground-secondary">
                    <span style={{ color: statusColor(game.status) }}>{statusLabel(game.status)}</span>
                    {[game.plataforma, game.ano].filter(Boolean).map((part) => ` · ${part}`)}
                  </span>
                  {(game.inicio || game.final) && (
                    <span className="truncate text-xs text-foreground-secondary">
                      {[game.inicio, game.final].filter(Boolean).join(" - ")}
                    </span>
                  )}
                </span>

                <span className="shrink-0 text-right text-xs text-foreground-secondary">
                  {game.nota && <span className="block font-medium text-foreground">★ {game.nota}</span>}
                  {game.tempoDeJogo}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}
