import { router } from 'expo-router';
import { useCallback } from 'react';
import { useApp } from '../state/AppState';

/** Opens a content route, or the paywall if it's premium and the user hasn't purchased. */
export function useOpenContent() {
  const { isPremium } = useApp();
  return useCallback(
    (href: string, premium: boolean) => {
      if (premium && !isPremium) router.push({ pathname: '/paywall', params: { next: href } });
      else router.push(href as never);
    },
    [isPremium],
  );
}
