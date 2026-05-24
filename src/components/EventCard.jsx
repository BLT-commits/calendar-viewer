import Badge, { ST } from './Badge.jsx';
import { getStatus, cleanTitle, fmtRange, NAMES } from '../utils/eventUtils.js';

export default function EventCard({ ev }) {
  const status = getStatus(ev.title, ev.gcStatus);
  const { color } = ST[status] || ST.other;
  const attendees = (ev.attendees || []).map(e => NAMES[e] || e);
  const desc =
    ev.description && ev.description.length > 60
      ? ev.description.slice(0, 60) + '…'
      : ev.description;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '68px 1fr auto',
        gap: '0 12px',
        alignItems: 'start',
        padding: '11px 14px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderLeft: `3px solid ${color}`,
        borderRadius: '8px',
        transition: 'background .12s',
      }}
      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
    >
      <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', lineHeight: 1.6 }}>
        {fmtRange(ev.start, ev.end)}
      </div>

      <div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: '#f1f5f9', lineHeight: 1.45, marginBottom: 2 }}>
          {cleanTitle(ev.title)}
        </div>
        {ev.location && (
          <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 2 }}>
            📍 {ev.location}
          </div>
        )}
        {desc && (
          <div style={{ fontSize: 11, color: '#475569', lineHeight: 1.4, marginBottom: 4 }}>
            {desc}
          </div>
        )}
        {attendees.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 5 }}>
            {attendees.map(a => (
              <span
                key={a}
                style={{
                  fontSize: 11, padding: '1px 6px', borderRadius: 4,
                  background: 'rgba(99,102,241,0.14)', color: '#a5b4fc',
                  border: '1px solid rgba(99,102,241,0.28)',
                }}
              >{a}</span>
            ))}
          </div>
        )}
      </div>

      <div style={{ paddingTop: 1 }}>
        <Badge status={status} />
      </div>
    </div>
  );
}
