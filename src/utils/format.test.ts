import { describe, expect, it } from 'vitest';
import { capitalize, getRatingWidth } from './format';

describe('Function: capitalize', () => {
  it('should make the first letter uppercase', () => {
    expect(capitalize('apartment')).toBe('Apartment');
  });

  it('should keep an already capitalized string unchanged', () => {
    expect(capitalize('Hotel')).toBe('Hotel');
  });

  it('should return an empty string for an empty string', () => {
    expect(capitalize('')).toBe('');
  });

  it('should not change the rest of the string', () => {
    expect(capitalize('room Number')).toBe('Room Number');
  });
});

describe('Function: getRatingWidth', () => {
  it('should return zero width for zero rating', () => {
    expect(getRatingWidth(0)).toBe('0%');
  });

  it('should round the rating down to the nearest star', () => {
    expect(getRatingWidth(4.4)).toBe('80%');
  });

  it('should round the rating up to the nearest star', () => {
    expect(getRatingWidth(4.5)).toBe('100%');
  });

  it('should return full width for the maximum rating', () => {
    expect(getRatingWidth(5)).toBe('100%');
  });

  it('should not exceed full width for a rating above the maximum', () => {
    expect(getRatingWidth(7)).toBe('100%');
  });
});
