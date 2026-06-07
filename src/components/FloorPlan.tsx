interface FloorPlanProps {
  title: string;
  theme: string;
  compact?: boolean;
}

const themeColors: Record<string, { wall: string; room: string; accent: string }> = {
  river: { wall: '#2f6f73', room: '#e4f0ee', accent: '#e36f52' },
  park: { wall: '#497c5d', room: '#eaf3e6', accent: '#c8895c' },
  metro: { wall: '#46586b', room: '#e7edf5', accent: '#d88b43' },
  lake: { wall: '#386f8b', room: '#e5f4f8', accent: '#6fa58d' },
  city: { wall: '#815f49', room: '#f3eee7', accent: '#da7b63' },
  sunset: { wall: '#7b5b87', room: '#f1eaf4', accent: '#e3a952' },
};

export function FloorPlan({ title, theme, compact = false }: FloorPlanProps) {
  const colors = themeColors[theme] ?? themeColors.river;

  return (
    <svg className={`floor-plan ${compact ? 'floor-plan-small' : ''}`} viewBox="0 0 420 300" role="img" aria-label={`${title} 户型图`}>
      <rect x="16" y="16" width="388" height="268" rx="8" fill="#ffffff" stroke={colors.wall} strokeWidth="10" />
      <rect x="36" y="38" width="184" height="122" rx="4" fill={colors.room} stroke={colors.wall} strokeWidth="5" />
      <rect x="230" y="38" width="138" height="88" rx="4" fill="#f8faf9" stroke={colors.wall} strokeWidth="5" />
      <rect x="230" y="138" width="138" height="116" rx="4" fill={colors.room} stroke={colors.wall} strokeWidth="5" />
      <rect x="36" y="174" width="112" height="80" rx="4" fill="#f8faf9" stroke={colors.wall} strokeWidth="5" />
      <rect x="160" y="174" width="60" height="80" rx="4" fill="#f8faf9" stroke={colors.wall} strokeWidth="5" />
      <rect x="54" y="58" width="92" height="28" rx="6" fill={colors.accent} opacity="0.85" />
      <rect x="250" y="58" width="80" height="34" rx="6" fill={colors.accent} opacity="0.45" />
      <rect x="250" y="160" width="88" height="48" rx="8" fill={colors.accent} opacity="0.6" />
      <rect x="56" y="196" width="64" height="34" rx="6" fill={colors.accent} opacity="0.35" />
      <path d="M 150 160 C 150 178 166 188 188 188" stroke={colors.wall} strokeWidth="4" fill="none" />
      <path d="M 220 126 C 238 126 246 138 246 154" stroke={colors.wall} strokeWidth="4" fill="none" />
      {!compact && (
        <>
          <text x="58" y="118" fill="#1f2933" fontSize="20" fontWeight="700">客餐厅</text>
          <text x="262" y="92" fill="#1f2933" fontSize="18" fontWeight="700">主卧</text>
          <text x="270" y="214" fill="#1f2933" fontSize="18" fontWeight="700">次卧</text>
          <text x="66" y="226" fill="#1f2933" fontSize="16" fontWeight="700">厨房</text>
          <text x="170" y="226" fill="#1f2933" fontSize="16" fontWeight="700">卫浴</text>
        </>
      )}
    </svg>
  );
}
