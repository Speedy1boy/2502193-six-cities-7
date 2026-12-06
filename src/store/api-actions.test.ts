import MockAdapter from 'axios-mock-adapter';
import { beforeEach, describe, expect, it } from 'vitest';
import { APIRoute } from '../const';
import { createAPI } from '../services/api';
import {
  createMockStore,
  extractActionsTypes,
  makeFakeFullOffer,
  makeFakeOffer,
  makeFakeReview,
  makeFakeState,
  makeFakeUser,
} from '../utils/mocks';
import {
  changeFavoriteStatusAction,
  checkAuthAction,
  fetchFavoritesAction,
  fetchOfferAction,
  fetchOffersAction,
  postCommentAction,
} from './api-actions';


describe('Async actions', () => {
  const api = createAPI();
  const mockAxiosAdapter = new MockAdapter(api);

  const setup = () => createMockStore(makeFakeState(), api);

  beforeEach(() => {
    mockAxiosAdapter.reset();
  });


  describe('fetchOffersAction', () => {
    it('should dispatch "pending" and "fulfilled" when server responds with 200', async () => {
      const offers = [makeFakeOffer({ id: '1' }), makeFakeOffer({ id: '2' })];
      mockAxiosAdapter.onGet(APIRoute.Offers).reply(200, offers);
      const { store, dispatchedActions } = setup();

      await store.dispatch(fetchOffersAction());

      const fulfilledAction = dispatchedActions[1] as ReturnType<typeof fetchOffersAction.fulfilled>;
      expect(extractActionsTypes(dispatchedActions)).toEqual([
        fetchOffersAction.pending.type,
        fetchOffersAction.fulfilled.type,
      ]);
      expect(fulfilledAction.payload).toEqual(offers);
    });


    it('should dispatch "pending" and "rejected" when server responds with 500', async () => {
      mockAxiosAdapter.onGet(APIRoute.Offers).reply(500, []);
      const { store, dispatchedActions } = setup();

      await store.dispatch(fetchOffersAction());

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        fetchOffersAction.pending.type,
        fetchOffersAction.rejected.type,
      ]);
    });
  });


  describe('fetchFavoritesAction', () => {
    it('should dispatch "pending" and "fulfilled" when server responds with 200', async () => {
      const favorites = [makeFakeOffer({ id: '3', isFavorite: true })];
      mockAxiosAdapter.onGet(APIRoute.Favorite).reply(200, favorites);
      const { store, dispatchedActions } = setup();

      await store.dispatch(fetchFavoritesAction());

      const fulfilledAction = dispatchedActions[1] as ReturnType<typeof fetchFavoritesAction.fulfilled>;
      expect(extractActionsTypes(dispatchedActions)).toEqual([
        fetchFavoritesAction.pending.type,
        fetchFavoritesAction.fulfilled.type,
      ]);
      expect(fulfilledAction.payload).toEqual(favorites);
    });


    it('should dispatch "pending" and "rejected" when server responds with 401', async () => {
      mockAxiosAdapter.onGet(APIRoute.Favorite).reply(401, {});
      const { store, dispatchedActions } = setup();

      await store.dispatch(fetchFavoritesAction());

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        fetchFavoritesAction.pending.type,
        fetchFavoritesAction.rejected.type,
      ]);
    });
  });


  describe('changeFavoriteStatusAction', () => {
    it('should dispatch "pending" and "fulfilled" when server responds with 200', async () => {
      const updatedOffer = makeFakeFullOffer({ id: '1', isFavorite: true });
      mockAxiosAdapter.onPost(`${APIRoute.Favorite}/1/1`).reply(200, updatedOffer);
      const { store, dispatchedActions } = setup();

      await store.dispatch(changeFavoriteStatusAction({ offerId: '1', status: 1 }));

      const fulfilledAction = dispatchedActions[1] as ReturnType<typeof changeFavoriteStatusAction.fulfilled>;
      expect(extractActionsTypes(dispatchedActions)).toEqual([
        changeFavoriteStatusAction.pending.type,
        changeFavoriteStatusAction.fulfilled.type,
      ]);
      expect(fulfilledAction.payload).toEqual(updatedOffer);
    });


    it('should dispatch "pending" and "rejected" when server responds with 401', async () => {
      mockAxiosAdapter.onPost(`${APIRoute.Favorite}/1/1`).reply(401, {});
      const { store, dispatchedActions } = setup();

      await store.dispatch(changeFavoriteStatusAction({ offerId: '1', status: 1 }));

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        changeFavoriteStatusAction.pending.type,
        changeFavoriteStatusAction.rejected.type,
      ]);
    });
  });


  describe('fetchOfferAction', () => {
    it('should dispatch "pending" and "fulfilled" when all requests succeed', async () => {
      const offer = makeFakeFullOffer({ id: '1' });
      const nearbyOffers = [makeFakeOffer({ id: '2' })];
      const reviews = [makeFakeReview({ id: '5' })];
      mockAxiosAdapter.onGet(`${APIRoute.Offers}/1`).reply(200, offer);
      mockAxiosAdapter.onGet(`${APIRoute.Offers}/1/nearby`).reply(200, nearbyOffers);
      mockAxiosAdapter.onGet(`${APIRoute.Comments}/1`).reply(200, reviews);
      const { store, dispatchedActions } = setup();

      await store.dispatch(fetchOfferAction('1'));

      const fulfilledAction = dispatchedActions[1] as ReturnType<typeof fetchOfferAction.fulfilled>;
      expect(extractActionsTypes(dispatchedActions)).toEqual([
        fetchOfferAction.pending.type,
        fetchOfferAction.fulfilled.type,
      ]);
      expect(fulfilledAction.payload).toEqual({ offer, nearbyOffers, reviews });
    });


    it('should dispatch "pending" and "rejected" with status 404 as payload when offer is not found', async () => {
      mockAxiosAdapter.onGet(`${APIRoute.Offers}/unknown`).reply(404, {});
      mockAxiosAdapter.onGet(`${APIRoute.Offers}/unknown/nearby`).reply(404, {});
      mockAxiosAdapter.onGet(`${APIRoute.Comments}/unknown`).reply(404, {});
      const { store, dispatchedActions } = setup();

      const result = await store.dispatch(fetchOfferAction('unknown'));

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        fetchOfferAction.pending.type,
        fetchOfferAction.rejected.type,
      ]);
      expect(result.payload).toBe(404);
    });


    it('should dispatch "pending" and "rejected" with null payload on network error', async () => {
      mockAxiosAdapter.onGet(`${APIRoute.Offers}/1`).networkError();
      mockAxiosAdapter.onGet(`${APIRoute.Offers}/1/nearby`).networkError();
      mockAxiosAdapter.onGet(`${APIRoute.Comments}/1`).networkError();
      const { store, dispatchedActions } = setup();

      const result = await store.dispatch(fetchOfferAction('1'));

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        fetchOfferAction.pending.type,
        fetchOfferAction.rejected.type,
      ]);
      expect(result.payload).toBeNull();
    });
  });


  describe('postCommentAction', () => {
    it('should dispatch "pending" and "fulfilled" when server responds with 200', async () => {
      const review = makeFakeReview({ id: '7', comment: 'Posted review' });
      mockAxiosAdapter.onPost(`${APIRoute.Comments}/1`).reply(200, review);
      const { store, dispatchedActions } = setup();

      await store.dispatch(postCommentAction({ offerId: '1', comment: 'Posted review', rating: 5 }));

      const fulfilledAction = dispatchedActions[1] as ReturnType<typeof postCommentAction.fulfilled>;
      expect(extractActionsTypes(dispatchedActions)).toEqual([
        postCommentAction.pending.type,
        postCommentAction.fulfilled.type,
      ]);
      expect(fulfilledAction.payload).toEqual(review);
    });


    it('should dispatch "pending" and "rejected" when server responds with 400', async () => {
      mockAxiosAdapter.onPost(`${APIRoute.Comments}/1`).reply(400, {});
      const { store, dispatchedActions } = setup();

      await store.dispatch(postCommentAction({ offerId: '1', comment: 'Short', rating: 5 }));

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        postCommentAction.pending.type,
        postCommentAction.rejected.type,
      ]);
    });
  });


  describe('checkAuthAction', () => {
    it('should dispatch "pending", favorites request and "fulfilled" when user is authorized', async () => {
      const user = makeFakeUser();
      mockAxiosAdapter.onGet(APIRoute.Login).reply(200, user);
      mockAxiosAdapter.onGet(APIRoute.Favorite).reply(200, []);
      const { store, dispatchedActions } = setup();

      const result = await store.dispatch(checkAuthAction());

      const actionsTypes = extractActionsTypes(dispatchedActions);
      expect(actionsTypes[0]).toBe(checkAuthAction.pending.type);
      expect(actionsTypes).toEqual(
        expect.arrayContaining([
          fetchFavoritesAction.pending.type,
          checkAuthAction.fulfilled.type,
        ])
      );
      expect(result.payload).toEqual(user);
    });


    it('should dispatch "pending" and "rejected" when server responds with 401', async () => {
      mockAxiosAdapter.onGet(APIRoute.Login).reply(401, {});
      const { store, dispatchedActions } = setup();

      await store.dispatch(checkAuthAction());

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        checkAuthAction.pending.type,
        checkAuthAction.rejected.type,
      ]);
    });
  });
});
