import { useCallback, useEffect, useMemo, useState } from 'react';
import type { DecorationStyleId, Favorite } from '../types';

const STORAGE_KEY = '3d-house-viewer:favorites';

function readFavorites(): Favorite[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as Favorite[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>(() => readFavorites());

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const favoriteIds = useMemo(() => new Set(favorites.map((item) => item.houseTypeId)), [favorites]);

  const isFavorite = useCallback(
    (houseTypeId: string) => favoriteIds.has(houseTypeId),
    [favoriteIds],
  );

  const toggleFavorite = useCallback((houseTypeId: string, styleId: DecorationStyleId = 'modern') => {
    setFavorites((current) => {
      if (current.some((item) => item.houseTypeId === houseTypeId)) {
        return current.filter((item) => item.houseTypeId !== houseTypeId);
      }
      return [...current, { houseTypeId, styleId }];
    });
  }, []);

  const removeFavorite = useCallback((houseTypeId: string) => {
    setFavorites((current) => current.filter((item) => item.houseTypeId !== houseTypeId));
  }, []);

  const updateFavoriteStyle = useCallback((houseTypeId: string, styleId: DecorationStyleId) => {
    setFavorites((current) =>
      current.map((item) => (item.houseTypeId === houseTypeId ? { ...item, styleId } : item)),
    );
  }, []);

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    removeFavorite,
    updateFavoriteStyle,
  };
}
