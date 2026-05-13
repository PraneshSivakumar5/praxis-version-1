export function DisciplineScore({ score, trend, size = 'default' }) {
  const sizes = {
    small: {
      score: { fontSize: '1.125rem', fontWeight: 700 },
      arrow: { fontSize: '1rem' },
    },
    default: {
      score: { fontSize: '1.875rem', fontWeight: 700 },
      arrow: { fontSize: '1.5rem' },
    },
    large: {
      score: { fontSize: '3rem', fontWeight: 700 },
      arrow: { fontSize: '2.25rem' },
    },
  }

  const trendConfig = {
    improving: { arrow: '↑', color: '#16A34A' },
    declining: { arrow: '↓', color: '#DC2626' },
    stable: { arrow: '→', color: '#64748B' },
  }

  const t = trendConfig[trend] || trendConfig.stable
  const s = sizes[size] || sizes.default

  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '4px' }}>
      <span style={{ ...s.score, color: 'var(--text-primary, #f1f5f9)' }}>{score}</span>
      <span style={{ ...s.arrow, color: t.color }}>{t.arrow}</span>
    </span>
  )
}
