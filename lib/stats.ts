import { STATUSES } from "./sheetSchema";
import type { Game } from "./sheetSchema";

export interface CountEntry {
  label: string;
  value: number;
  /** The games behind the count, so the UI can list them. */
  games: Game[];
  /** Total hours played across the games in this bucket, when known. */
  hours?: number;
}

export interface GameStats {
  totalGames: number;
  totalHours: number;
  /** Games with a readable play time — the ones adding up to totalHours. */
  playedGames: Game[];
  /** Games with a numeric score — the ones averaged into notaMedia. */
  ratedGames: Game[];
  /** Finished games missing data, which leaves them out of some of the numbers above. */
  incomplete: CountEntry[];
  notaMedia: number | null;
  plataformaTop: string | null;
  byStatus: (CountEntry & { status: string })[];
  byAno: CountEntry[];
  byNota: CountEntry[];
  byPlataforma: CountEntry[];
  byAnoInicio: CountEntry[];
  byAnoFinal: CountEntry[];
}

export const MONTH_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export type DateField = "inicio" | "final";

/**
 * Parses the sheet's free-text Início/Final dates. Most rows are dd/mm/yyyy, but older
 * entries only ever recorded the year (e.g. "2022") — those still count toward the
 * yearly totals (month: null), they just can't be placed in a monthly breakdown.
 * "-", blank or anything else yields null.
 */
function parseDateBR(value: string): { year: number; month: number | null } | null {
  const trimmed = value.trim();

  const full = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (full) {
    const month = Number(full[2]);
    const year = Number(full[3]);
    if (month < 1 || month > 12) return null;
    return { year, month };
  }

  const yearOnly = trimmed.match(/^(\d{4})$/);
  if (yearOnly) return { year: Number(yearOnly[1]), month: null };

  return null;
}

/**
 * The Final column also holds the date a game was paused ("Stopped"), so it only counts
 * as a completion date when the game was actually finished.
 */
export function parseCompletionDate(game: Game): { year: number; month: number | null } | null {
  return game.status === "Played" ? parseDateBR(game.final) : null;
}

function parseDateField(game: Game, field: DateField) {
  return field === "inicio" ? parseDateBR(game.inicio) : parseCompletionDate(game);
}

/**
 * Reads a free-text duration as decimal hours: "45h", "12,5 horas", "1h30", "1h 30min",
 * "1:30" or "45min". Anything else falls back to its first number; "Indefinido" yields null.
 */
export function parseHours(value: string): number | null {
  const text = value.trim().toLowerCase().replace(",", ".");

  // Minutes must be glued to the "h" ("1h30") or carry their own unit ("1h 30min").
  const hoursAndMinutes =
    text.match(/(\d+)\s*h(?:oras?)?(?:\s*(?:e\s*)?(\d{1,2})\s*m|([0-5]\d))/) ?? text.match(/^(\d+):([0-5]\d)(?::\d{2})?$/);
  if (hoursAndMinutes) {
    const [, hours, minutes, gluedMinutes] = hoursAndMinutes;
    return Number(hours) + Number(minutes ?? gluedMinutes) / 60;
  }

  const minutesOnly = text.match(/^(\d+)\s*m(?:in(?:utos?)?)?$/);
  if (minutesOnly) return Number(minutesOnly[1]) / 60;

  const first = text.match(/\d+(?:\.\d+)?/);
  return first ? Number(first[0]) : null;
}

function toEntry(label: string, games: Game[]): CountEntry {
  let hours: number | undefined;
  for (const game of games) {
    const gameHours = parseHours(game.tempoDeJogo);
    if (gameHours !== null) hours = (hours ?? 0) + gameHours;
  }
  return { label, value: games.length, games, hours };
}

/** Buckets games by the key returned for each one; games with no key are left out. */
function groupBy(games: Game[], getKey: (game: Game) => string | null): CountEntry[] {
  const groups = new Map<string, Game[]>();
  for (const game of games) {
    const key = getKey(game);
    if (!key) continue;
    const group = groups.get(key);
    if (group) group.push(game);
    else groups.set(key, [game]);
  }
  return [...groups.entries()].map(([label, group]) => toEntry(label, group));
}

const byNumericLabel = (a: CountEntry, b: CountEntry) => Number(a.label) - Number(b.label);

function countsByYear(games: Game[], field: DateField): CountEntry[] {
  return groupBy(games, (game) => {
    const parsed = parseDateField(game, field);
    return parsed ? String(parsed.year) : null;
  }).sort(byNumericLabel);
}

export interface MonthlyBreakdown {
  months: CountEntry[];
  /** Games that fall in `year` but only have a bare year on the sheet — no month to place them in. */
  undated: Game[];
}

/** 12-entry Jan-Dez breakdown of games with `field` (inicio/final) falling in `year`. */
export function computeMonthlyCounts(games: Game[], year: number, field: DateField): MonthlyBreakdown {
  const months: Game[][] = MONTH_LABELS.map(() => []);
  const undated: Game[] = [];

  for (const game of games) {
    const parsed = parseDateField(game, field);
    if (!parsed || parsed.year !== year) continue;

    if (parsed.month === null) undated.push(game);
    else months[parsed.month - 1].push(game);
  }

  return { months: months.map((group, i) => toEntry(MONTH_LABELS[i], group)), undated };
}

export function computeGameStats(games: Game[]): GameStats {
  const ratedGames = games.filter((g) => g.nota && Number.isFinite(Number(g.nota)));
  const playedGames = games.filter((g) => parseHours(g.tempoDeJogo) !== null);

  const byPlataforma = groupBy(games, (g) => (g.plataforma === "-" ? null : g.plataforma)).sort((a, b) => b.value - a.value);

  const byStatus = STATUSES.map((status) => ({
    status,
    ...toEntry(
      status,
      games.filter((g) => g.status === status)
    ),
  }));

  const finished = games.filter((g) => g.status === "Played");
  const incomplete = [
    toEntry("Sem data final", finished.filter((g) => !parseCompletionDate(g))),
    toEntry("Sem nota", finished.filter((g) => !ratedGames.includes(g))),
    toEntry("Sem tempo de jogo", finished.filter((g) => !playedGames.includes(g))),
  ].filter((entry) => entry.value > 0);

  return {
    totalGames: games.length,
    totalHours: Math.round(playedGames.reduce((sum, g) => sum + (parseHours(g.tempoDeJogo) ?? 0), 0)),
    playedGames,
    notaMedia: ratedGames.length > 0 ? ratedGames.reduce((sum, g) => sum + Number(g.nota), 0) / ratedGames.length : null,
    ratedGames,
    incomplete,
    plataformaTop: byPlataforma[0]?.label ?? null,
    byStatus,
    byAno: groupBy(games, (g) => g.ano).sort(byNumericLabel),
    byNota: groupBy(ratedGames, (g) => String(Math.round(Number(g.nota)))).sort(byNumericLabel),
    byPlataforma,
    byAnoInicio: countsByYear(games, "inicio"),
    byAnoFinal: countsByYear(games, "final"),
  };
}
