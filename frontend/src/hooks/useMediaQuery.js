import { useEffect, useState } from 'react';

export function useMediaQuery(query) {
  const get = () => Boolean(window.matchMedia?.(query).matches);
  const [matches, setMatches] = useState(get);

  useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return undefined;
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}
