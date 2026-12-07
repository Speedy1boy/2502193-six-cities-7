import { describe, expect, it } from 'vitest';
import { NameSpace } from '../../const';
import { OffersData } from '../../types/state';
import { makeFakeFullOffer, makeFakeOffer, makeFakeReview, makeFakeState } from '../../utils/mocks';
import {
  changeFavoriteStatusAction,
  fetchFavoritesAction,
  fetchOfferAction,
  fetchOffersAction,
  logoutAction,
  postCommentAction,
} from '../api-actions';
import { offersData, resetOfferErrors } from './offers-data';

describe('offersData slice', () => {
  const initialState: OffersData = {
    offers: [],
    favoriteOffers: [],
    isOffersDataLoading: false,
    isOffersLoadingFailed: false,
    currentOffer: null,
    nearbyOffers: [],
    reviews: [],
    isCurrentOfferLoading: false,
    isOfferNotFound: false,
    isOfferLoadingFailed: false,
  };

  it('should return initial state with empty action', () => {
    const result = offersData.reducer(undefined, { type: '' });

    expect(result).toEqual(initialState);
  });

  it('should return current state with unknown action', () => {
    const result = offersData.reducer(initialState, { type: 'UNKNOWN_ACTION' });

    expect(result).toEqual(initialState);
  });

  it('should reset both offer error flags with "resetOfferErrors"', () => {
    const state: OffersData = {
      ...initialState,
      isOfferNotFound: true,
      isOfferLoadingFailed: true,
    };

    const result = offersData.reducer(state, resetOfferErrors());

    expect(result.isOfferNotFound).toBe(false);
    expect(result.isOfferLoadingFailed).toBe(false);
  });

  it('should set "isOffersDataLoading" to true with "fetchOffersAction.pending"', () => {
    const result = offersData.reducer(initialState, fetchOffersAction.pending('', undefined));

    expect(result.isOffersDataLoading).toBe(true);
  });

  it('should reset offers failure flag with "fetchOffersAction.pending"', () => {
    const state: OffersData = { ...initialState, isOffersLoadingFailed: true };

    const result = offersData.reducer(state, fetchOffersAction.pending('', undefined));

    expect(result.isOffersLoadingFailed).toBe(false);
    expect(result.isOffersDataLoading).toBe(true);
  });

  it('should save offers and reset loading with "fetchOffersAction.fulfilled"', () => {
    const offers = [makeFakeOffer({ id: '1' }), makeFakeOffer({ id: '2' })];
    const state: OffersData = { ...initialState, isOffersDataLoading: true };

    const result = offersData.reducer(state, fetchOffersAction.fulfilled(offers, '', undefined));

    expect(result.offers).toEqual(offers);
    expect(result.isOffersDataLoading).toBe(false);
    expect(result.isOffersLoadingFailed).toBe(false);
  });

  it('should reset loading and set failure flag with "fetchOffersAction.rejected"', () => {
    const state: OffersData = { ...initialState, isOffersDataLoading: true };

    const result = offersData.reducer(state, fetchOffersAction.rejected(null, '', undefined));

    expect(result.isOffersDataLoading).toBe(false);
    expect(result.isOffersLoadingFailed).toBe(true);
    expect(result.offers).toEqual([]);
  });

  it('should keep already loaded offers with "fetchOffersAction.rejected"', () => {
    const offers = [makeFakeOffer({ id: '1' })];
    const state: OffersData = { ...initialState, offers };

    const result = offersData.reducer(state, fetchOffersAction.rejected(null, '', undefined));

    expect(result.offers).toEqual(offers);
  });

  it('should save favorite offers with "fetchFavoritesAction.fulfilled"', () => {
    const favorites = [makeFakeOffer({ id: '5', isFavorite: true })];

    const result = offersData.reducer(
      initialState,
      fetchFavoritesAction.fulfilled(favorites, '', undefined)
    );

    expect(result.favoriteOffers).toEqual(favorites);
  });

  it('should mark offer as favorite everywhere with "changeFavoriteStatusAction.fulfilled"', () => {
    const state: OffersData = {
      ...initialState,
      offers: [makeFakeOffer({ id: '1' }), makeFakeOffer({ id: '2' })],
      nearbyOffers: [makeFakeOffer({ id: '1' })],
      currentOffer: makeFakeFullOffer({ id: '1' }),
    };
    const updatedOffer = makeFakeFullOffer({ id: '1', isFavorite: true });

    const result = offersData.reducer(
      state,
      changeFavoriteStatusAction.fulfilled(updatedOffer, '', { offerId: '1', status: 1 })
    );

    expect(result.offers[0].isFavorite).toBe(true);
    expect(result.offers[1].isFavorite).toBe(false);
    expect(result.nearbyOffers[0].isFavorite).toBe(true);
    expect(result.currentOffer?.isFavorite).toBe(true);
    expect(result.favoriteOffers).toHaveLength(1);
    expect(result.favoriteOffers[0].id).toBe('1');
  });

  it('should remove offer from favorites with "changeFavoriteStatusAction.fulfilled"', () => {
    const state: OffersData = {
      ...initialState,
      offers: [
        makeFakeOffer({ id: '1', isFavorite: true }),
        makeFakeOffer({ id: '2', isFavorite: true }),
      ],
      favoriteOffers: [
        makeFakeOffer({ id: '1', isFavorite: true }),
        makeFakeOffer({ id: '2', isFavorite: true }),
      ],
    };
    const updatedOffer = makeFakeFullOffer({ id: '1', isFavorite: false });

    const result = offersData.reducer(
      state,
      changeFavoriteStatusAction.fulfilled(updatedOffer, '', { offerId: '1', status: 0 })
    );

    expect(result.offers[0].isFavorite).toBe(false);
    expect(result.offers[1].isFavorite).toBe(true);
    expect(result.favoriteOffers).toHaveLength(1);
    expect(result.favoriteOffers[0].id).toBe('2');
  });

  it('should not duplicate an offer in favorites when it is added twice', () => {
    const offer = makeFakeFullOffer({ id: '5', isFavorite: true });
    const initial = makeFakeState({ data: { favoriteOffers: [offer] } })[NameSpace.Data];

    const result = offersData.reducer(
      initial,
      changeFavoriteStatusAction.fulfilled(offer, '', { offerId: '5', status: 1 })
    );

    expect(result.favoriteOffers).toHaveLength(1);
  });

  it('should not change lists when the updated offer is absent from them', () => {
    const initial = makeFakeState({
      data: {
        offers: [makeFakeOffer({ id: '1' })],
        nearbyOffers: [makeFakeOffer({ id: '2' })],
      },
    })[NameSpace.Data];
    const updated = makeFakeFullOffer({ id: '99', isFavorite: true });

    const result = offersData.reducer(
      initial,
      changeFavoriteStatusAction.fulfilled(updated, '', { offerId: '99', status: 1 })
    );

    expect(result.offers).toEqual(initial.offers);
    expect(result.nearbyOffers).toEqual(initial.nearbyOffers);
    expect(result.currentOffer).toBeNull();
  });

  it('should not touch currentOffer with a different id', () => {
    const initial = makeFakeState({
      data: { currentOffer: makeFakeFullOffer({ id: '1', isFavorite: false }) },
    })[NameSpace.Data];
    const updated = makeFakeFullOffer({ id: '2', isFavorite: true });

    const result = offersData.reducer(
      initial,
      changeFavoriteStatusAction.fulfilled(updated, '', { offerId: '2', status: 1 })
    );

    expect(result.currentOffer?.isFavorite).toBe(false);
  });

  it('should reset favorites with "logoutAction.fulfilled"', () => {
    const state: OffersData = {
      ...initialState,
      favoriteOffers: [makeFakeOffer({ id: '1', isFavorite: true })],
      nearbyOffers: [makeFakeOffer({ id: '1', isFavorite: true })],
      currentOffer: makeFakeFullOffer({ id: '1', isFavorite: true }),
    };

    const result = offersData.reducer(state, logoutAction.fulfilled(undefined, '', undefined));

    expect(result.favoriteOffers).toEqual([]);
    expect(result.nearbyOffers[0].isFavorite).toBe(false);
    expect(result.currentOffer?.isFavorite).toBe(false);
  });

  it('should reset favorite flags in all offers on logoutAction.fulfilled', () => {
    const initial = makeFakeState({
      data: {
        offers: [makeFakeOffer({ id: '1', isFavorite: true })],
        favoriteOffers: [makeFakeOffer({ id: '1', isFavorite: true })],
      },
    })[NameSpace.Data];

    const result = offersData.reducer(initial, logoutAction.fulfilled(undefined, '', undefined));

    expect(result.offers[0].isFavorite).toBe(false);
    expect(result.favoriteOffers).toEqual([]);
  });

  it('should save offer data with "fetchOfferAction.fulfilled"', () => {
    const payload = {
      offer: makeFakeFullOffer({ id: '1' }),
      nearbyOffers: [makeFakeOffer({ id: '2' }), makeFakeOffer({ id: '3' })],
      reviews: [makeFakeReview({ id: '10' })],
    };
    const state: OffersData = { ...initialState, isCurrentOfferLoading: true };

    const result = offersData.reducer(state, fetchOfferAction.fulfilled(payload, '', '1'));

    expect(result.currentOffer).toEqual(payload.offer);
    expect(result.nearbyOffers).toEqual(payload.nearbyOffers);
    expect(result.reviews).toEqual(payload.reviews);
    expect(result.isCurrentOfferLoading).toBe(false);
  });

  it('should reset error flags and start loading on fetchOfferAction.pending', () => {
    const initial = makeFakeState({
      data: { isOfferNotFound: true, isOfferLoadingFailed: true },
    })[NameSpace.Data];

    const result = offersData.reducer(initial, fetchOfferAction.pending('', '1'));

    expect(result.isOfferNotFound).toBe(false);
    expect(result.isOfferLoadingFailed).toBe(false);
    expect(result.isCurrentOfferLoading).toBe(true);
  });

  it('should set isOfferNotFound on fetchOfferAction.rejected with status 404', () => {
    const initial = makeFakeState({ data: { isCurrentOfferLoading: true } })[NameSpace.Data];

    const result = offersData.reducer(initial, fetchOfferAction.rejected(null, '', '1', 404));

    expect(result.isCurrentOfferLoading).toBe(false);
    expect(result.isOfferNotFound).toBe(true);
    expect(result.isOfferLoadingFailed).toBe(false);
  });

  it('should set isOfferLoadingFailed on fetchOfferAction.rejected without status', () => {
    const initial = makeFakeState({ data: { isCurrentOfferLoading: true } })[NameSpace.Data];

    const result = offersData.reducer(initial, fetchOfferAction.rejected(null, '', '1', null));

    expect(result.isCurrentOfferLoading).toBe(false);
    expect(result.isOfferNotFound).toBe(false);
    expect(result.isOfferLoadingFailed).toBe(true);
  });

  it('should add review with "postCommentAction.fulfilled"', () => {
    const existingReview = makeFakeReview({ id: '1' });
    const newReview = makeFakeReview({ id: '2', comment: 'New review' });
    const state: OffersData = { ...initialState, reviews: [existingReview] };

    const result = offersData.reducer(
      state,
      postCommentAction.fulfilled(newReview, '', { offerId: '1', comment: 'New review', rating: 5 })
    );

    expect(result.reviews).toEqual([existingReview, newReview]);
  });
});
