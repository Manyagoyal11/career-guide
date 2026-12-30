import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

/** Loads GET data for a page. Returns { status: 'loading' | 'ready' | 'error', data, error, reload, setData }. */
export function useLoad(path) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [round, setRound] = useState(0);

  useEffect(() => {
    let current = true; // ignore an answer that arrives after the student left the page
    setState({ status: 'loading', data: null, error: null });
    api(path).then(
      (data) => current && setState({ status: 'ready', data, error: null }),
      (error) => current && setState({ status: 'error', data: null, error }),
    );
    return () => {
      current = false;
    };
  }, [path, round]);

  const reload = useCallback(() => setRound((n) => n + 1), []);
  const setData = useCallback((data) => setState({ status: 'ready', data, error: null }), []);
  return { ...state, reload, setData };
}
