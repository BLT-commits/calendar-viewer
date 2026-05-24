export const CALENDAR_ID =
  'c_4ab57b6e48fab1a7a6c947d57beee5c3fb8400bb6a6dba0c90119b872cfe6dfa@group.calendar.google.com';

export const NAMES = {
  'satoshi_shibata@backline.jp': '柴田聡',
  'k_yoshigai@backline.jp': '吉開賢人',
};

export function getStatus(title, gcStatus) {
  if (!title) return 'other';
  if (
    title.startsWith('キャンセル') ||
    title.includes('❌') ||
    gcStatus === 'cancelled'
  ) return 'cancelled';
  if (
    title.startsWith('（仮）') ||
    title.startsWith('(仮)') ||
    title.startsWith('[仮]') ||
    gcStatus === 'tentative'
  ) return 'tentative';
  if (title.startsWith('【') || title.startsWith('[')) return 'active';
  return 'confirmed';
}

export function cleanTitle(title) {
  return (title || '')
    .replace(/^(キャンセル\s*|（仮）|\(仮\)|\[仮\]|【[^】]*】|\[[^\]]*\]|※\s*)/, '')
    .trim();
}

export function fmtRange(start, end) {
  const sd = new Date(start + 'T00:00:00');
  const ed = new Date(end + 'T00:00:00');
  const fmt = d => `${d.getMonth() + 1}/${d.getDate()}`;
  // Google Calendar の end は exclusive（翌日になっている）
  const edAdj = new Date(ed.getTime() - 86400000);
  if (sd.getTime() >= edAdj.getTime()) return fmt(sd);
  return `${fmt(sd)}〜${fmt(edAdj)}`;
}

export function normalizeEvent(gcEvent) {
  const start =
    gcEvent.start?.date || gcEvent.start?.dateTime?.slice(0, 10) || '';
  const end =
    gcEvent.end?.date || gcEvent.end?.dateTime?.slice(0, 10) || '';
  return {
    title: gcEvent.summary || '',
    start,
    end,
    location: gcEvent.location || '',
    description: gcEvent.description || '',
    attendees: (gcEvent.attendees || []).map(a => a.email),
    gcStatus: gcEvent.status || 'confirmed',
  };
}

export function groupByMonth(events) {
  const map = {};
  events.forEach(ev => {
    if (!ev.start) return;
    const d = new Date(ev.start + 'T00:00:00');
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    (map[key] = map[key] || []).push(ev);
  });
  return map;
}
