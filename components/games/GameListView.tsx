"use client";

import { Gamepad2 } from "lucide-react";
import type { Game } from "@/lib/sheetSchema";
import { statusColor, statusLabel } from "@/lib/statusStyles";
import { useSortableGame } from "./SortableGames";

interface GameListViewProps {
  games: Game[];
  onSelect: (game: Game) => void;
  sortable: boolean;
}

const HEADERS = [
  "Capa",
  "Nome",
  "Status",
  "Gênero",
  "Plataforma",
  "Comprado",
  "Tempo médio",
  "Ano",
  "Início",
  "Final",
  "Tempo de jogo",
  "Nota",
];

export function GameListView({ games, onSelect, sortable }: GameListViewProps) {
  return (
    <div className="max-h-[calc(100vh-10rem)] overflow-auto rounded-2xl border border-border">
      <table className="w-full min-w-[900px] border-collapse text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-foreground-secondary">
            {HEADERS.map((header) => (
              <th key={header} className="sticky top-0 z-10 whitespace-nowrap bg-surface px-4 py-3 font-medium shadow-[inset_0_-1px_0_var(--border)]">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {games.map((game) => (
            <GameRow key={game.id} game={game} onSelect={onSelect} sortable={sortable} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GameRow({ game, onSelect, sortable }: { game: Game; onSelect: (game: Game) => void; sortable: boolean }) {
  const { draggable, props } = useSortableGame(game, sortable);

  return (
    <tr
      {...props}
      tabIndex={draggable ? 0 : undefined}
      onClick={() => onSelect(game)}
      className={`cursor-pointer border-b border-border last:border-b-0 hover:bg-white/5 transition-colors ${
        draggable ? "select-none [-webkit-touch-callout:none]" : ""
      }`}
    >
      <td className="px-4 py-2">
        <div className="h-14 w-10 overflow-hidden rounded-md bg-white/5 flex items-center justify-center">
          {game.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={game.image} alt="" draggable={false} className="h-full w-full object-cover" />
          ) : (
            <Gamepad2 size={16} className="text-foreground-secondary" />
          )}
        </div>
      </td>
      <td className="px-4 py-2 font-medium text-foreground max-w-[220px] truncate">{game.title}</td>
      <td className="px-4 py-2">
        <span
          className="rounded-full px-2.5 py-1 text-xs font-medium text-white whitespace-nowrap"
          style={{ backgroundColor: statusColor(game.status) }}
        >
          {statusLabel(game.status)}
        </span>
      </td>
      <td className="px-4 py-2 text-foreground-secondary max-w-[200px] truncate">{game.genero || "-"}</td>
      <td className="px-4 py-2 text-foreground-secondary whitespace-nowrap">{game.plataforma || "-"}</td>
      <td className="px-4 py-2 text-foreground-secondary">{game.comprado ? "Sim" : "Não"}</td>
      <td className="px-4 py-2 text-foreground-secondary whitespace-nowrap">{game.tempoMedio || "-"}</td>
      <td className="px-4 py-2 text-foreground-secondary">{game.ano || "-"}</td>
      <td className="px-4 py-2 text-foreground-secondary whitespace-nowrap">{game.inicio || "-"}</td>
      <td className="px-4 py-2 text-foreground-secondary whitespace-nowrap">{game.final || "-"}</td>
      <td className="px-4 py-2 text-foreground-secondary whitespace-nowrap">{game.tempoDeJogo || "-"}</td>
      <td className="px-4 py-2 text-foreground-secondary">{game.nota || "-"}</td>
    </tr>
  );
}
