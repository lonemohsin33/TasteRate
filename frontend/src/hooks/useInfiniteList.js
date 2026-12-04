import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Offset-paginated list for infinite scroll.
 * `fetchPage(offset, signal)` must be memoised; when its identity changes (e.g. a filter changed)
 * the list resets and in-flight requests from the old query are aborted and ignored.
 */
export default function useInfiniteList(fetchPage) {
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const ctl = useRef({ gen: 0, busy: false, nextOffset: 0, abort: null });

  const loadMore = useCallback(async () => {
    const c = ctl.current;
    if (c.busy || c.nextOffset === null) return;
    const gen = c.gen;
    const abort = new AbortController();
    c.abort = abort;
    c.busy = true;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPage(c.nextOffset, abort.signal);
      if (gen !== c.gen) return;
      // De-duplicate: ratings may change between pages, shifting items across page boundaries.
      setItems((prev) => {
        const seen = new Set(prev.map((i) => i.id));
        return [...prev, ...data.items.filter((i) => !seen.has(i.id))];
      });
      c.nextOffset = data.next_offset;
      setHasMore(data.next_offset !== null);
    } catch (err) {
      if (err.name !== 'AbortError' && gen === c.gen) setError(err);
    } finally {
      if (gen === c.gen) {
        c.busy = false;
        setLoading(false);
      }
    }
  }, [fetchPage]);

  useEffect(() => {
    const c = ctl.current;
    c.gen += 1;
    c.abort?.abort();
    c.busy = false;
    c.nextOffset = 0;
    setItems([]);
    setHasMore(true);
    setError(null);
    loadMore();
    return () => c.abort?.abort();
  }, [loadMore]);

  // Callback ref for a sentinel element; it is re-mounted after every page so that if the
  // sentinel is still on screen (page not yet full) the observer fires again immediately.
  const observer = useRef(null);
  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;
  const sentinelRef = useCallback((node) => {
    observer.current?.disconnect();
    if (!node) return;
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) loadMoreRef.current();
    }, { rootMargin: '300px' });
    observer.current.observe(node);
  }, []);

  // Removing an item server-side shifts later rows back by one; adjust the offset so nothing is skipped.
  const removeItem = useCallback((id) => {
    if (ctl.current.nextOffset) ctl.current.nextOffset -= 1;
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  return { items, hasMore, loading, error, loadMore, sentinelRef, removeItem, showSentinel: hasMore && !loading && !error };
}
