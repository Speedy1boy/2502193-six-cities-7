import { describe, expect, it } from 'vitest';
import { capitalize } from './format';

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
