import type { HeatmapMode } from '../types';

/** Linear interpolation between two hex colors. t in [0,1]. */
function lerpHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ar = (pa >> 16) & 0xff, ag = (pa >> 8) & 0xff, ab = pa & 0xff;
  const br = (pb >> 16) & 0xff, bg = (pb >> 8) & 0xff, bb = pb & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `#${((r << 16) | (g << 8) | bl).toString(16).padStart(6, '0')}`;
}

/** Multi-stop gradient — t in [0,1]. */
function gradient(stops: string[], t: number): string {
  if (t <= 0) return stops[0];
  if (t >= 1) return stops[stops.length - 1];
  const seg = t * (stops.length - 1);
  const i = Math.floor(seg);
  return lerpHex(stops[i], stops[i + 1], seg - i);
}

export interface HeatmapColorOpts {
  mode: HeatmapMode;
  /** Numeric metric for this country (e.g. inflation %, GDP, FX rate). null => fallback color. */
  value: number | null;
  /** Min observed value across all countries for the current mode. */
  min: number;
  /** Max observed value. */
  max: number;
  /** Color to use when value is null. */
  fallback: string;
}

/**
 * Maps a metric value to a color based on the heatmap mode.
 * - inflation: green (low) -> yellow -> red (high), 0-25% expected range
 * - gdp:       blue gradient on log scale
 * - fx:        purple gradient on log scale (strong currency = dark, weak = light)
 */
export function heatColor({ mode, value, min, max, fallback }: HeatmapColorOpts): string {
  if (mode === 'none' || value == null) return fallback;

  if (mode === 'inflation') {
    // Clamp range — typical: <2% (good), 2-5% (normal), >10% (bad)
    const v = Math.max(0, Math.min(25, value));
    const t = v / 25;
    return gradient(['#10b981', '#facc15', '#ef4444'], t);
  }

  if (mode === 'gdp' || mode === 'fx') {
    // Log scale because both span many orders of magnitude.
    if (min <= 0 || max <= 0 || min === max) return fallback;
    const lmin = Math.log(min);
    const lmax = Math.log(max);
    const t = (Math.log(Math.max(value, min)) - lmin) / (lmax - lmin);
    if (mode === 'gdp') {
      return gradient(['#1e293b', '#3b82f6', '#22d3ee'], t);
    }
    // fx — invert so a STRONGER currency (lower rate vs USD) is darker.
    return gradient(['#a855f7', '#6366f1', '#1e293b'], 1 - t);
  }

  return fallback;
}
