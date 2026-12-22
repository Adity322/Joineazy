import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';

// Runs an async loader on mount and whenever `deps` change. Keeps the previous
// data visible while reloading, ignores stale responses, and signs the user out
// if the API says the session is no longer valid.
export function useAsync(loader, deps = []) {
  const { expireSession } = useAuth();
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const latest = useRef(0);

  const run = useCallback(async () => {
    latest.current += 1;
    const id = latest.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await loaderRef.current();
      if (id === latest.current) setState({ data, error: null, loading: false });
      return data;
    } catch (err) {
      if (id !== latest.current) return undefined;
      if (err instanceof ApiError && err.status === 401) {
        expireSession(err.message);
        return undefined;
      }
      setState((s) => ({ data: s.data, error: err, loading: false }));
      return undefined;
    }
  }, [expireSession]);

  useEffect(() => {
    run();
    return () => {
      latest.current += 1; // drop any in-flight response after unmount / dep change
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload: run };
}
