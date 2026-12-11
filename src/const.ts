import { City } from './types/offer';

export enum AppRoute {
  Main = '/',
  Login = '/login',
  Favorites = '/favorites',
  Offer = '/offer/:id',
  NotFound = '/404',
}

export enum AuthorizationStatus {
  Auth = 'AUTH',
  NoAuth = 'NO_AUTH',
  Unknown = 'UNKNOWN',
}

export enum APIRoute {
  Offers = '/offers',
  Login = '/login',
  Logout = '/logout',
  Comments = '/comments',
  Favorite = '/favorite',
}

export enum SortOption {
  Popular = 'Popular',
  PriceLowToHigh = 'Price: low to high',
  PriceHighToLow = 'Price: high to low',
  TopRatedFirst = 'Top rated first',
}

export enum NameSpace {
  Data = 'data',
  App = 'app',
  User = 'user',
}

export enum FavoriteStatus {
  Removed = 0,
  Added = 1,
}

export const CardType = {
  Cities: 'cities',
  NearPlaces: 'near-places',
  Favorites: 'favorites',
} as const;

export type CardTypeName = (typeof CardType)[keyof typeof CardType];

export const Limit = {
  OfferImages: 6,
  NearbyOffers: 3,
  Reviews: 10,
} as const;

export const ReviewLength = {
  Min: 50,
  Max: 300,
} as const;

export const RatingScale = {
  Max: 5,
  PercentPerStar: 20,
} as const;

export const MarkerSize = {
  Width: 27,
  Height: 39,
} as const;

export const MarkerIconUrl = {
  Default: 'img/pin.svg',
  Current: 'img/pin-active.svg',
} as const;

export const CardImageSize = {
  Default: { Width: 260, Height: 200 },
  Favorites: { Width: 150, Height: 110 },
} as const;

export const DATE_LOCALE = 'en-US';

export const PASSWORD_PATTERN = /^(?=.*[a-zA-Z])(?=.*\d).+$/;

export const CITIES: City[] = [
  {
    name: 'Paris',
    location: {
      latitude: 48.85661,
      longitude: 2.351499,
      zoom: 13,
    },
  },
  {
    name: 'Cologne',
    location: {
      latitude: 50.938361,
      longitude: 6.959974,
      zoom: 13,
    },
  },
  {
    name: 'Brussels',
    location: {
      latitude: 50.846557,
      longitude: 4.351697,
      zoom: 13,
    },
  },
  {
    name: 'Amsterdam',
    location: {
      latitude: 52.370216,
      longitude: 4.895168,
      zoom: 10,
    },
  },
  {
    name: 'Hamburg',
    location: {
      latitude: 53.550341,
      longitude: 10.000654,
      zoom: 13,
    },
  },
  {
    name: 'Dusseldorf',
    location: {
      latitude: 51.225402,
      longitude: 6.776314,
      zoom: 13,
    },
  },
];
