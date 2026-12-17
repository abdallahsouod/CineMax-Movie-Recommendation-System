import { useCallback, useEffect, useState } from 'react';
// Runs an async loader; exposes loading / error / data / reload.
export function useApi(loader, deps = [], { skip = false } = {}) {
  const [state, setState] = useState({ loading: !skip, error: null, data: null });
  const run = useCallback(async () => {
    if (skip) { setState({ loading: false, error: null, data: null }); return; }
    setState((s) => ({ ...s, loading: true, error: null }));
    try { setState({ loading: false, error: null, data: await loader() }); }
    catch (e) { setState({ loading: false, error: e, data: null }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip, ...deps]);
  useEffect(() => { run(); }, [run]);
  return { ...state, reload: run, setData: (d) => setState((s) => ({ ...s, data: typeof d === 'function' ? d(s.data) : d })) };
}
