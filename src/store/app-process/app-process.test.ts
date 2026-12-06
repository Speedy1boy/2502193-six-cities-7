import { describe, expect, it } from 'vitest';
import { CITIES } from '../../const';
import { appProcess, changeCity } from './app-process';

describe('appProcess slice', () => {
  it('should return initial state with empty action', () => {
    const result = appProcess.reducer(undefined, { type: '' });

    expect(result).toEqual({ city: CITIES[0] });
  });

  it('should return current state with unknown action', () => {
    const state = { city: CITIES[2] };

    const result = appProcess.reducer(state, { type: 'UNKNOWN_ACTION' });

    expect(result).toEqual(state);
  });

  it('should change city with "changeCity" action', () => {
    const state = { city: CITIES[0] };

    const result = appProcess.reducer(state, changeCity(CITIES[3]));

    expect(result).toEqual({ city: CITIES[3] });
  });
});
