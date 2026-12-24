import { useCallback, useEffect, useState } from 'react';

/** Calls the Express server. Throws an Error with .status and .fields on failure. */
export async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('The server is not answering. Check that it is still running.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    error.fields = data.errors ?? {};
    throw error;
  }
  return data;
}

/** Loads data when a page opens, and again whenever the path changes. */
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true; // ignores a slow answer that arrives after a newer one
    setState((old) => ({ ...old, loading: true, error: '' }));
    api(path)
      .then((data) => current && setState({ data, error: '', loading: false }))
      .catch((error) => current && setState({ data: null, error: error.message, loading: false }));
    return () => { current = false; };
  }, [path, version]);

  const reload = useCallback(() => setVersion((number) => number + 1), []);
  return { ...state, reload };
}

/** "2026-12-21 14:05:00" -> "21 Dec 2026, 2:05 pm" */
export function formatDate(value, withTime = true) {
  const date = new Date(value.replace(' ', 'T'));
  const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  if (!withTime) return day;
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  return `${day}, ${time}`;
}
