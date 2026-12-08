import { Action, configureStore, Middleware } from '@reduxjs/toolkit';
import { AxiosInstance } from 'axios';
import { AuthorizationStatus, CITIES, NameSpace } from '../const';
import { createAPI } from '../services/api';
import { FullOffer, Offer } from '../types/offer';
import { Review } from '../types/review';
import { AppProcess, OffersData, State, UserProcess } from '../types/state';
import { UserData } from '../types/user-data';

export const makeFakeOffer = (overrides: Partial<Offer> = {}): Offer => ({
  id: '1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  isFavorite: false,
  isPremium: false,
  rating: 4,
  previewImage: 'img/apartment-01.jpg',
  city: CITIES[0],
  location: {
    latitude: 48.85661,
    longitude: 2.351499,
    zoom: 8,
  },
  ...overrides,
});

export const makeFakeFullOffer = (overrides: Partial<FullOffer> = {}): FullOffer => ({
  ...makeFakeOffer(),
  description: 'A quiet cozy and picturesque place',
  bedrooms: 3,
  goods: ['Wi-Fi', 'Kitchen'],
  host: {
    name: 'Angelina',
    avatarUrl: 'img/avatar-angelina.jpg',
    isPro: true,
  },
  images: ['img/room.jpg'],
  maxAdults: 4,
  ...overrides,
});

export const makeFakeReview = (overrides: Partial<Review> = {}): Review => ({
  id: '1',
  date: '2019-05-08T14:13:56.569Z',
  user: {
    name: 'Max',
    avatarUrl: 'img/avatar-max.jpg',
    isPro: false,
  },
  comment: 'A quiet cozy and picturesque place that hides behind a river',
  rating: 4,
  ...overrides,
});

export const makeFakeUser = (overrides: Partial<UserData> = {}): UserData => ({
  name: 'Oliver',
  avatarUrl: 'img/1.png',
  isPro: false,
  email: 'oliver.conner@gmail.com',
  token: 'secret',
  ...overrides,
});

type StateOverrides = {
  app?: Partial<AppProcess>;
  data?: Partial<OffersData>;
  user?: Partial<UserProcess>;
};

export const makeFakeState = (overrides: StateOverrides = {}): State => ({
  [NameSpace.App]: {
    city: CITIES[0],
    ...overrides.app,
  },
  [NameSpace.Data]: {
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
    ...overrides.data,
  },
  [NameSpace.User]: {
    authorizationStatus: AuthorizationStatus.NoAuth,
    userData: null,
    ...overrides.user,
  },
});

export const createMockStore = (
  state: State = makeFakeState(),
  api: AxiosInstance = createAPI()
) => {
  const dispatchedActions: Action<string>[] = [];

  const recorder: Middleware = () => (next) => (action) => {
    dispatchedActions.push(action as Action<string>);
    return next(action) as unknown;
  };

  const store = configureStore({
    reducer: (currentState: State = state) => currentState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: { extraArgument: api },
        serializableCheck: false,
        immutableCheck: false,
      }).concat(recorder),
  });

  return { store, dispatchedActions };
};

export const extractActionsTypes = (actions: Action<string>[]): string[] =>
  actions.map(({ type }) => type);
