import { useEffect, useState } from 'react';
import type { RateMap } from '../types';

const API = (base: string) =>
  `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${base.toLowerCase()}.json`;

const POLL_MS = 60_000;

interface State {
  rates: RateMap | null;
  loading: boolean;
  error: string | null;
  updatedAt: Date | null;
}

/**
 * Live USD-based exchange rates, polled every 60s from the free
 * jsDelivr-hosted fawazahmed0/currency-api. USD is fixed as the base
 * because USD/EUR/UAH are derivable from it.
 */
export function useExchangeRates(): State {
  const [state, setState] = useState<State>({
    rates: null,
    loading: true,
    error: null,
    updatedAt: null,
  });

  useEffect(() => {
    let cancelled = false;

    const fetchOnce = async () => {
      try {
        const res = await fetch(API('usd'));
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        setState({
          rates: data.usd as RateMap,
          loading: false,
          error: null,
          updatedAt: new Date(),
        });
      } catch (err) {
        if (cancelled) return;
        setState((s) => ({ ...s, loading: false, error: (err as Error).message }));
      }
    };

    fetchOnce();
    const id = window.setInterval(fetchOnce, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return state;
}
