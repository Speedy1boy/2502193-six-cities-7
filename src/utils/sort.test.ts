import { describe, expect, it } from 'vitest';
import { SortOption } from '../const';
import { makeFakeOffer } from './mocks';
import { sortOffers } from './sort';

describe('Function: sortOffers', () => {
  const offers = [
    makeFakeOffer({ id: '1', price: 200, rating: 3 }),
    makeFakeOffer({ id: '2', price: 100, rating: 5 }),
    makeFakeOffer({ id: '3', price: 300, rating: 4 }),
  ];

  const getIds = (items: typeof offers) => items.map((offer) => offer.id);

  it('should keep the original order for the popular option', () => {
    expect(getIds(sortOffers(offers, SortOption.Popular))).toEqual(['1', '2', '3']);
  });

  it('should sort by price from low to high', () => {
    expect(getIds(sortOffers(offers, SortOption.PriceLowToHigh))).toEqual(['2', '1', '3']);
  });

  it('should sort by price from high to low', () => {
    expect(getIds(sortOffers(offers, SortOption.PriceHighToLow))).toEqual(['3', '1', '2']);
  });

  it('should sort by rating from top to bottom', () => {
    expect(getIds(sortOffers(offers, SortOption.TopRatedFirst))).toEqual(['2', '3', '1']);
  });

  it('should not mutate the source array', () => {
    sortOffers(offers, SortOption.PriceLowToHigh);

    expect(getIds(offers)).toEqual(['1', '2', '3']);
  });

  it('should return an empty array for an empty list', () => {
    expect(sortOffers([], SortOption.TopRatedFirst)).toEqual([]);
  });
});
