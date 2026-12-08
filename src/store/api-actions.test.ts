import MockAdapter from 'axios-mock-adapter';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { APIRoute } from '../const';
import { createAPI } from '../services/api';
import { dropToken, saveToken } from '../services/token';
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
  loginAction,
  logoutAction,
  postCommentAction,
} from './api-actions';

vi.mock('../services/token');

describe('Async actions', () => {
  const api = createAPI();
  const mockAxiosAdapter = new MockAdapter(api);

  const setup = () => createMockStore(makeFakeState(), api);

  beforeEach(() => {
    mockAxiosAdapter.reset();
    vi.clearAllMocks();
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

    it('should dispatch "pending" and "rejected" on network error', async () => {
      mockAxiosAdapter.onGet(APIRoute.Offers).networkError();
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

    it('should request removal from favorites with status 0', async () => {
      const updatedOffer = makeFakeFullOffer({ id: '1', isFavorite: false });
      mockAxiosAdapter.onPost(`${APIRoute.Favorite}/1/0`).reply(200, updatedOffer);
      const { store } = setup();

      const result = await store.dispatch(changeFavoriteStatusAction({ offerId: '1', status: 0 }));

      expect(result.payload).toEqual(updatedOffer);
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

    it('should dispatch "pending" and "rejected" with status 500 as payload on server error', async () => {
      mockAxiosAdapter.onGet(`${APIRoute.Offers}/1`).reply(500, {});
      mockAxiosAdapter.onGet(`${APIRoute.Offers}/1/nearby`).reply(500, {});
      mockAxiosAdapter.onGet(`${APIRoute.Comments}/1`).reply(500, {});
      const { store } = setup();

      const result = await store.dispatch(fetchOfferAction('1'));

      expect(result.payload).toBe(500);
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

    it('should send only comment and rating in the request body', async () => {
      mockAxiosAdapter.onPost(`${APIRoute.Comments}/1`).reply(200, makeFakeReview());
      const { store } = setup();

      await store.dispatch(postCommentAction({ offerId: '1', comment: 'Posted review', rating: 4 }));

      expect(JSON.parse(mockAxiosAdapter.history.post[0].data as string)).toEqual({
        comment: 'Posted review',
        rating: 4,
      });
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

    it('should not request favorites and should not save the token when user is not authorized', async () => {
      mockAxiosAdapter.onGet(APIRoute.Login).reply(401, {});
      const { store, dispatchedActions } = setup();

      await store.dispatch(checkAuthAction());

      expect(extractActionsTypes(dispatchedActions)).not.toContain(fetchFavoritesAction.pending.type);
      expect(saveToken).not.toHaveBeenCalled();
    });
  });

  describe('loginAction', () => {
    const authData = { email: 'oliver.conner@gmail.com', password: 'abc123' };

    it('should save the token, load offers and favorites and dispatch "fulfilled" on success', async () => {
      const user = makeFakeUser({ token: 'secret-token' });
      mockAxiosAdapter.onPost(APIRoute.Login).reply(200, user);
      mockAxiosAdapter.onGet(APIRoute.Offers).reply(200, []);
      mockAxiosAdapter.onGet(APIRoute.Favorite).reply(200, []);
      const { store, dispatchedActions } = setup();

      const result = await store.dispatch(loginAction(authData));

      const actionsTypes = extractActionsTypes(dispatchedActions);
      expect(actionsTypes[0]).toBe(loginAction.pending.type);
      expect(actionsTypes).toEqual(
        expect.arrayContaining([
          fetchOffersAction.pending.type,
          fetchFavoritesAction.pending.type,
          loginAction.fulfilled.type,
        ])
      );
      expect(saveToken).toHaveBeenCalledTimes(1);
      expect(saveToken).toHaveBeenCalledWith('secret-token');
      expect(result.payload).toEqual(user);
    });

    it('should send email and password in the request body', async () => {
      mockAxiosAdapter.onPost(APIRoute.Login).reply(200, makeFakeUser());
      mockAxiosAdapter.onGet(APIRoute.Offers).reply(200, []);
      mockAxiosAdapter.onGet(APIRoute.Favorite).reply(200, []);
      const { store } = setup();

      await store.dispatch(loginAction(authData));

      expect(JSON.parse(mockAxiosAdapter.history.post[0].data as string)).toEqual(authData);
    });

    it('should dispatch "pending" and "rejected" and keep the token untouched when server responds with 400', async () => {
      mockAxiosAdapter.onPost(APIRoute.Login).reply(400, {});
      const { store, dispatchedActions } = setup();

      await store.dispatch(loginAction(authData));

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        loginAction.pending.type,
        loginAction.rejected.type,
      ]);
      expect(saveToken).not.toHaveBeenCalled();
    });

    it('should reject the unwrapped promise when login fails', async () => {
      mockAxiosAdapter.onPost(APIRoute.Login).reply(400, {});
      const { store } = setup();

      await expect(store.dispatch(loginAction(authData)).unwrap()).rejects.toBeDefined();
    });
  });

  describe('logoutAction', () => {
    it('should drop the token, reload offers and dispatch "fulfilled" on success', async () => {
      mockAxiosAdapter.onDelete(APIRoute.Logout).reply(204);
      mockAxiosAdapter.onGet(APIRoute.Offers).reply(200, []);
      const { store, dispatchedActions } = setup();

      await store.dispatch(logoutAction());

      const actionsTypes = extractActionsTypes(dispatchedActions);
      expect(actionsTypes[0]).toBe(logoutAction.pending.type);
      expect(actionsTypes).toEqual(
        expect.arrayContaining([
          fetchOffersAction.pending.type,
          logoutAction.fulfilled.type,
        ])
      );
      expect(dropToken).toHaveBeenCalledTimes(1);
    });

    it('should dispatch "pending" and "rejected" and keep the token when server responds with 401', async () => {
      mockAxiosAdapter.onDelete(APIRoute.Logout).reply(401, {});
      const { store, dispatchedActions } = setup();

      await store.dispatch(logoutAction());

      expect(extractActionsTypes(dispatchedActions)).toEqual([
        logoutAction.pending.type,
        logoutAction.rejected.type,
      ]);
      expect(dropToken).not.toHaveBeenCalled();
    });
  });
});
