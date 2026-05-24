import { useState, useEffect, useCallback, useRef } from 'react';
import { normalizeEvent, CALENDAR_ID } from '../utils/eventUtils.js';

const SCOPES = 'https://www.googleapis.com/auth/calendar.readonly';
const DISCOVERY_DOC =
  'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest';

function loadScript(src) {
  return new Promise(resolve => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    document.body.appendChild(s);
  });
}

export function useGoogleCalendar({ clientId, apiKey }) {
  const [events, setEvents] = useState([]);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const tokenClientRef = useRef(null);
  const gapiReadyRef = useRef(false);

  const fetchEvents = useCallback(async () => {
    if (!gapiReadyRef.current) return;
    setLoading(true);
    setError(null);
    try {
      const now = new Date();
      const from = new Date(now.getFullYear() - 1, now.getMonth(), 1);
      const to = new Date(now.getFullYear() + 1, 11, 31);

      const response = await window.gapi.client.calendar.events.list({
        calendarId: CALENDAR_ID,
        timeMin: from.toISOString(),
        timeMax: to.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
        maxResults: 1000,
      });
      setEvents((response.result.items || []).map(normalizeEvent));
    } catch (err) {
      setError(err.message || 'カレンダーの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        await Promise.all([
          loadScript('https://apis.google.com/js/api.js'),
          loadScript('https://accounts.google.com/gsi/client'),
        ]);
        if (cancelled) return;

        await new Promise(resolve => window.gapi.load('client', resolve));
        await window.gapi.client.init({ apiKey, discoveryDocs: [DISCOVERY_DOC] });
        gapiReadyRef.current = true;

        tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: SCOPES,
          callback: async response => {
            if (response.error) { setError(response.error); return; }
            setIsSignedIn(true);
            await fetchEvents();
          },
        });

        // キャッシュ済みトークンがあればそのまま取得
        if (window.gapi.client.getToken()) {
          setIsSignedIn(true);
          fetchEvents();
        }
      } catch (err) {
        if (!cancelled) setError(err.message || '初期化に失敗しました');
      }
    }
    init();
    return () => { cancelled = true; };
  }, [clientId, apiKey, fetchEvents]);

  const signIn = useCallback(() => {
    tokenClientRef.current?.requestAccessToken({ prompt: '' });
  }, []);

  const signOut = useCallback(() => {
    const token = window.gapi.client.getToken();
    if (token) {
      window.google.accounts.oauth2.revoke(token.access_token);
      window.gapi.client.setToken(null);
    }
    setIsSignedIn(false);
    setEvents([]);
  }, []);

  return { events, isSignedIn, loading, error, signIn, signOut, refetch: fetchEvents };
}
