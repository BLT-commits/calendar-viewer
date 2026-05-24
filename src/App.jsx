import { useState, useMemo } from 'react';
import { useGoogleCalendar } from './hooks/useGoogleCalendar.js';
import EventCard from './components/EventCard.jsx';
import { groupByMonth, getStatus } from './utils/eventUtils.js';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;

const FILTERS = [
  { value: 'all',       label: 'すべて' },
  { value: 'confirmed', label: '確定' },
  { value: 'active',    label: '進行中' },
  { value: 'tentative', label: '仮' },
  { value: 'cancelled', label: 'キャンセル' },
];

export default function App() {
  const { events, isSignedIn, loading, error, signIn, signOut, refetch } =
    useGoogleCalendar({ clientId: CLIENT_ID, apiKey: API_KEY });

  const [selMonth, setSelMonth] = useState(null);
  const [filter, setFilter] = useState('all');

  const grouped = useMemo(() => groupByMonth(events), [events]);
  const months  = useMemo(() => Object.keys(grouped).sort(), [grouped]);

  const initMonth = useMemo(() => {
    const n = new Date();
    const c = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`;
    return months.includes(c) ? c : months[0];
  }, [months]);

  const active = selMonth || initMonth;

  const shown = useMemo(() => {
    const evs = [...(grouped[active] || [])].sort((a, b) =>
      a.start.localeCompare(b.start)
    );
    return filter === 'all'
      ? evs
      : evs.filter(ev => getStatus(ev.title, ev.gcStatus) === filter);
  }, [grouped, active, filter]);

  function mlabel(k) {
    const [y, m] = k.split('-');
    return `${y}年${+m}月`;
  }

  /* ─── ログイン画面 ─── */
  if (!isSignedIn) {
    return (
      <div style={{
        minHeight: '100vh', background: '#070c19',
        fontFamily: "'Noto Sans JP','Hiragino Kaku Gothic ProN',sans-serif",
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 16,
      }}>
        <div style={{
          width: 52, height: 52, borderRadius: 12, fontSize: 26,
          background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>📅</div>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#e2e8f0' }}>
          SC 月別案件一覧
        </h1>
        <p style={{ margin: 0, fontSize: 12, color: '#475569' }}>
          ShowCrew 案件管理カレンダー
        </p>
        {error && <p style={{ color: '#ef4444', fontSize: 13, maxWidth: 320, textAlign: 'center' }}>{error}</p>}
        <button
          onClick={signIn}
          style={{
            padding: '10px 28px', borderRadius: 8, cursor: 'pointer', fontSize: 14,
            fontWeight: 600, border: 'none', color: '#fff',
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
          }}
        >
          Googleでログイン
        </button>
      </div>
    );
  }

  /* ─── メイン画面 ─── */
  return (
    <div style={{
      minHeight: '100vh', background: '#070c19',
      fontFamily: "'Noto Sans JP','Hiragino Kaku Gothic ProN',sans-serif",
      color: '#e2e8f0',
    }}>
      {/* ヘッダー */}
      <div style={{
        background: 'linear-gradient(155deg,#0d1526 0%,#191050 100%)',
        borderBottom: '1px solid rgba(99,102,241,0.18)',
        padding: '18px 18px 0',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 8, flexShrink: 0, fontSize: 17,
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>📅</div>
            <div style={{ flex: 1 }}>
              <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em' }}>SC</h1>
              <p style={{ margin: 0, fontSize: 11, color: '#475569' }}>月別案件一覧</p>
            </div>
            <button
              onClick={refetch}
              style={{
                padding: '4px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 11,
                background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                color: '#64748b', marginRight: 6,
              }}
            >更新</button>
            <button
              onClick={signOut}
              style={{
                padding: '4px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 11,
                background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                color: '#64748b',
              }}
            >ログアウト</button>
          </div>

          {/* 月タブ */}
          <div style={{ display: 'flex', gap: 1, overflowX: 'auto', paddingBottom: 1 }}>
            {months.map(m => {
              const on = m === active;
              return (
                <button key={m} onClick={() => setSelMonth(m)} style={{
                  padding: '6px 11px', border: 'none', cursor: 'pointer',
                  borderBottom: on ? '2px solid #6366f1' : '2px solid transparent',
                  background: on ? 'rgba(99,102,241,0.18)' : 'transparent',
                  color: on ? '#a5b4fc' : '#64748b',
                  fontSize: 12, fontWeight: on ? 700 : 400,
                  whiteSpace: 'nowrap', borderRadius: '5px 5px 0 0', transition: 'all .12s',
                }}>
                  {mlabel(m)}
                  <span style={{
                    marginLeft: 4, fontSize: 10, borderRadius: 9, padding: '1px 5px',
                    background: on ? 'rgba(99,102,241,0.32)' : 'rgba(255,255,255,0.05)',
                    color: on ? '#c7d2fe' : '#475569',
                  }}>{(grouped[m] || []).length}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* メイン */}
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '18px' }}>
        {/* フィルター */}
        <div style={{ display: 'flex', gap: 5, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#475569' }}>表示:</span>
          {FILTERS.map(f => {
            const on = filter === f.value;
            return (
              <button key={f.value} onClick={() => setFilter(f.value)} style={{
                padding: '4px 10px', cursor: 'pointer', fontSize: 11, borderRadius: 16,
                background: on ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                border: on ? '1px solid rgba(99,102,241,0.45)' : '1px solid rgba(255,255,255,0.08)',
                color: on ? '#a5b4fc' : '#64748b', transition: 'all .12s',
              }}>{f.label}</button>
            );
          })}
          <span style={{ marginLeft: 'auto', fontSize: 11, color: '#475569' }}>{shown.length} 件</span>
        </div>

        {/* ローディング */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#475569', fontSize: 13 }}>
            読み込み中...
          </div>
        )}

        {/* エラー */}
        {!loading && error && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#ef4444', fontSize: 13 }}>
            {error}
          </div>
        )}

        {/* リスト */}
        {!loading && !error && shown.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#2d3748' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>📭</div>
            <p style={{ fontSize: 13 }}>該当する案件はありません</p>
          </div>
        )}

        {!loading && !error && shown.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {shown.map((ev, i) => (
              <EventCard key={ev.title + ev.start + i} ev={ev} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
