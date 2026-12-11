import { createSlice } from '@reduxjs/toolkit';
import { StatusCodes } from 'http-status-codes';
import { NameSpace } from '../../const';
import { OffersData } from '../../types/state';
import {
  changeFavoriteStatusAction,
  fetchFavoritesAction,
  fetchOfferAction,
  fetchOffersAction,
  logoutAction,
  postCommentAction,
} from '../api-actions';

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

export const offersData = createSlice({
  name: NameSpace.Data,
  initialState,
  reducers: {
    resetOfferErrors: (state) => {
      state.isOfferNotFound = false;
      state.isOfferLoadingFailed = false;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchOffersAction.pending, (state) => {
        state.isOffersDataLoading = true;
        state.isOffersLoadingFailed = false;
      })
      .addCase(fetchOffersAction.fulfilled, (state, action) => {
        state.offers = action.payload;
        state.isOffersDataLoading = false;
        state.isOffersLoadingFailed = false;
      })
      .addCase(fetchOffersAction.rejected, (state) => {
        state.isOffersDataLoading = false;
        state.isOffersLoadingFailed = true;
      })
      .addCase(fetchFavoritesAction.fulfilled, (state, action) => {
        state.favoriteOffers = action.payload;
      })
      .addCase(changeFavoriteStatusAction.fulfilled, (state, action) => {
        const updatedOffer = action.payload;

        const offerIndex = state.offers.findIndex((offer) => offer.id === updatedOffer.id);
        if (offerIndex !== -1) {
          state.offers[offerIndex].isFavorite = updatedOffer.isFavorite;
        }

        const nearbyIndex = state.nearbyOffers.findIndex((offer) => offer.id === updatedOffer.id);
        if (nearbyIndex !== -1) {
          state.nearbyOffers[nearbyIndex].isFavorite = updatedOffer.isFavorite;
        }

        if (state.currentOffer && state.currentOffer.id === updatedOffer.id) {
          state.currentOffer.isFavorite = updatedOffer.isFavorite;
        }

        if (updatedOffer.isFavorite) {
          const isAlreadyAdded = state.favoriteOffers.some((offer) => offer.id === updatedOffer.id);
          if (!isAlreadyAdded) {
            state.favoriteOffers.push(updatedOffer);
          }
        } else {
          state.favoriteOffers = state.favoriteOffers.filter(
            (offer) => offer.id !== updatedOffer.id
          );
        }
      })
      .addCase(logoutAction.fulfilled, (state) => {
        state.favoriteOffers = [];
        state.offers.forEach((offer) => {
          offer.isFavorite = false;
        });
        if (state.currentOffer) {
          state.currentOffer.isFavorite = false;
        }
        state.nearbyOffers.forEach((offer) => {
          offer.isFavorite = false;
        });
      })
      .addCase(fetchOfferAction.pending, (state) => {
        state.isCurrentOfferLoading = true;
        state.isOfferNotFound = false;
        state.isOfferLoadingFailed = false;
      })
      .addCase(fetchOfferAction.fulfilled, (state, action) => {
        state.currentOffer = action.payload.offer;
        state.nearbyOffers = action.payload.nearbyOffers;
        state.reviews = action.payload.reviews;
        state.isCurrentOfferLoading = false;
      })
      .addCase(fetchOfferAction.rejected, (state, action) => {
        state.isCurrentOfferLoading = false;
        state.isOfferNotFound = action.payload === StatusCodes.NOT_FOUND;
        state.isOfferLoadingFailed = action.payload !== StatusCodes.NOT_FOUND;
      })
      .addCase(postCommentAction.fulfilled, (state, action) => {
        state.reviews.push(action.payload);
      });
  },
});

export const { resetOfferErrors } = offersData.actions;
