import { SortOption } from '../const';
import { Offer } from '../types/offer';

export const sortOffers = (offers: Offer[], sortOption: SortOption): Offer[] => {
  const sortedOffers = [...offers];

  switch (sortOption) {
    case SortOption.PriceLowToHigh:
      return sortedOffers.sort((a, b) => a.price - b.price);
    case SortOption.PriceHighToLow:
      return sortedOffers.sort((a, b) => b.price - a.price);
    case SortOption.TopRatedFirst:
      return sortedOffers.sort((a, b) => b.rating - a.rating);
    default:
      return sortedOffers;
  }
};
