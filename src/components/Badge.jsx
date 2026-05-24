export const ST = {
  confirmed: { label: '確定',       color: '#22c55e', bg: 'rgba(34,197,94,0.12)' },
  cancelled: { label: 'キャンセル', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  tentative: { label: '仮',         color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  active:    { label: '進行中',     color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
  other:     { label: '−',         color: '#64748b', bg: 'rgba(100,116,139,0.08)' },
};

export default function Badge({ status }) {
  const s = ST[status] || ST.other;
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
      color: s.color, background: s.bg, border: `1px solid ${s.color}44`,
      whiteSpace: 'nowrap',
    }}>{s.label}</span>
  );
}
