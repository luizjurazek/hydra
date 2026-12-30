interface StatTileProps {
  label: string;
  value: string;
  onClick?: () => void;
}

export function StatTile({ label, value, onClick }: StatTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-surface flex flex-col gap-1 rounded-2xl p-4 text-left transition-colors hover:border-accent"
    >
      <span className="text-xs text-foreground-secondary">{label}</span>
      <span className="text-2xl font-semibold text-foreground">{value}</span>
    </button>
  );
}
