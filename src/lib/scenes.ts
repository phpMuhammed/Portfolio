/** Pure state for the project scenes. Quantities are illustrative marks, never measurements. */
export type Load = 'low' | 'medium' | 'high';

export interface Lanes {
  cache: number;
  database: number;
  queue: number;
}

const LANES: Record<Load, Lanes> = {
  low: { cache: 4, database: 2, queue: 2 },
  medium: { cache: 14, database: 3, queue: 7 },
  high: { cache: 40, database: 5, queue: 18 },
};

export const lanes = (load: Load): Lanes => LANES[load];

export interface Pharmacy {
  online: boolean;
  pharmacy: number;
  server: number;
}

export function sell(state: Pharmacy): Pharmacy {
  return {
    ...state,
    pharmacy: state.pharmacy + 1,
    server: state.online ? state.server + 1 : state.server,
  };
}

export function toggleLink(state: Pharmacy): Pharmacy {
  return state.online ? { ...state, online: false } : { ...state, online: true, server: state.pharmacy };
}

export const MAX_MARKS = 24;

export const visibleMarks = (count: number): number => Math.min(count, MAX_MARKS);
