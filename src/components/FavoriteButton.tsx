import { Heart } from 'lucide-react';

interface FavoriteButtonProps {
  active: boolean;
  onClick: () => void;
  label?: string;
  compact?: boolean;
}

export function FavoriteButton({ active, onClick, label, compact = false }: FavoriteButtonProps) {
  return (
    <button
      className={`button ${active ? 'button-danger' : 'button-muted'} ${compact ? 'button-icon-text' : ''}`}
      onClick={onClick}
      type="button"
      aria-pressed={active}
      title={active ? '取消收藏' : '收藏户型'}
    >
      <Heart size={18} fill={active ? 'currentColor' : 'none'} />
      {!compact && <span>{label ?? (active ? '已收藏' : '收藏')}</span>}
    </button>
  );
}
