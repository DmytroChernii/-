import { useEffect, useState } from 'react';

const STORAGE_KEY = 'cx-map-favs';

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function useFavorites(): {
  favorites: string[];
  isFavorite: (iso2: string) => boolean;
  toggle: (iso2: string) => void;
} {
  const [favorites, setFavorites] = useState<string[]>(read);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  return {
    favorites,
    isFavorite: (iso2) => favorites.includes(iso2),
    toggle: (iso2) =>
      setFavorites((prev) =>
        prev.includes(iso2) ? prev.filter((x) => x !== iso2) : [...prev, iso2]
      ),
  };
}
