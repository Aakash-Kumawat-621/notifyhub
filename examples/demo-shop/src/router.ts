import { useCallback, useEffect, useState } from 'react';

/**
 * The smallest router that does the job: the current path, and navigate()
 * without a page reload. A real app would use its own router here.
 */
export function usePath(): [string, (to: string) => void] {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    window.history.pushState(null, '', to);
    setPath(to);
    window.scrollTo(0, 0);
  }, []);

  return [path, navigate];
}
