import { fireEvent, render, screen } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoute, AuthorizationStatus } from '../../const';
import { createAPI } from '../../services/api';
import { changeFavoriteStatusAction, fetchOfferAction } from '../../store/api-actions';
import { resetOfferErrors } from '../../store/offers-data/offers-data';
import { OffersData } from '../../types/state';
import {
  createMockStore,
  extractActionsTypes,
  makeFakeFullOffer,
  makeFakeOffer,
  makeFakeReview,
  makeFakeState,
  makeFakeUser,
} from '../../utils/mocks';
import OfferPage from './offer-page';

vi.mock('../../components/map/map', () => ({
  default: ({ offers, selectedPoint }: { offers: unknown[]; selectedPoint: string | null }) => (
    <div data-testid="map" data-offers={offers.length} data-selected={selectedPoint ?? ''} />
  ),
}));

type Options = {
  data?: Partial<OffersData>;
  status?: AuthorizationStatus;
};

const renderOffer = ({ data = {}, status = AuthorizationStatus.NoAuth }: Options = {}) => {
  const api = createAPI();
  const mockAPI = new MockAdapter(api);
  mockAPI.onAny().reply(200, makeFakeFullOffer({ id: '1' }));
  const { store, dispatchedActions } = createMockStore(
    makeFakeState({
      data: { currentOffer: makeFakeFullOffer({ id: '1' }), ...data },
      user: {
        authorizationStatus: status,
        userData: status === AuthorizationStatus.Auth ? makeFakeUser() : null,
      },
    }),
    api
  );

  const { container, unmount } = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/offer/1']}>
        <Routes>
          <Route path={AppRoute.Offer} element={<OfferPage />} />
          <Route path={AppRoute.NotFound} element={<h1>404 stub</h1>} />
          <Route path={AppRoute.Login} element={<h1>Login stub</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return { container, dispatchedActions, unmount };
};

describe('OfferPage', () => {
  it('should render offer details', () => {
    renderOffer();

    expect(screen.getByRole('heading', { level: 1, name: 'Beautiful apartment' })).toBeInTheDocument();
    expect(screen.getByText('€120')).toBeInTheDocument();
    expect(screen.getByText('Angelina')).toBeInTheDocument();
    expect(screen.getByText('A quiet cozy and picturesque place')).toBeInTheDocument();
    expect(screen.getByText('Wi-Fi')).toBeInTheDocument();
    expect(screen.getByText('Kitchen')).toBeInTheDocument();
  });

  it('should render capitalized type of the offer', () => {
    const { container } = renderOffer({
      data: { currentOffer: makeFakeFullOffer({ id: '1', type: 'apartment' }) },
    });

    expect(container.querySelector('.offer__feature--entire')).toHaveTextContent('Apartment');
  });

  it('should render spinner when the offer is not loaded yet', () => {
    renderOffer({ data: { currentOffer: null } });

    expect(screen.getByText('Loading offers...')).toBeInTheDocument();
  });

  it('should render spinner when the stored offer does not match the route id', () => {
    renderOffer({ data: { currentOffer: makeFakeFullOffer({ id: '2' }) } });

    expect(screen.getByText('Loading offers...')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1, name: 'Beautiful apartment' })).not.toBeInTheDocument();
  });

  it('should redirect to the 404 page when the offer is not found', () => {
    renderOffer({ data: { isOfferNotFound: true } });

    expect(screen.getByText('404 stub')).toBeInTheDocument();
  });

  it('should render server unavailable message when loading failed', () => {
    renderOffer({ data: { isOfferLoadingFailed: true } });

    expect(screen.getByText('Server is unavailable')).toBeInTheDocument();
    expect(screen.getByText('Please try again later')).toBeInTheDocument();
    expect(screen.queryByTestId('map')).not.toBeInTheDocument();
  });

  it('should dispatch fetchOfferAction with the route id on mount', () => {
    const { dispatchedActions } = renderOffer();

    const pendingAction = dispatchedActions.find(
      ({ type }) => type === fetchOfferAction.pending.type
    ) as ReturnType<typeof fetchOfferAction.pending>;
    expect(pendingAction.meta.arg).toBe('1');
  });

  it('should dispatch resetOfferErrors when the page is left', () => {
    const { dispatchedActions, unmount } = renderOffer();

    unmount();

    expect(extractActionsTypes(dispatchedActions)).toContain(resetOfferErrors.type);
  });

  it('should render at most 6 gallery images', () => {
    const images = Array.from({ length: 8 }, (_, index) => `img/room-${index}.jpg`);

    const { container } = renderOffer({
      data: { currentOffer: makeFakeFullOffer({ id: '1', images }) },
    });

    expect(container.querySelectorAll('.offer__image')).toHaveLength(6);
  });

  it('should render premium mark only for premium offers', () => {
    const { container } = renderOffer({
      data: { currentOffer: makeFakeFullOffer({ id: '1', isPremium: true }) },
    });

    expect(container.querySelector('.offer__mark')).not.toBeNull();
  });

  it('should not render premium mark for regular offers', () => {
    const { container } = renderOffer({
      data: { currentOffer: makeFakeFullOffer({ id: '1', isPremium: false }) },
    });

    expect(container.querySelector('.offer__mark')).toBeNull();
  });

  it('should render plural forms for bedrooms and adults', () => {
    const { container } = renderOffer({
      data: { currentOffer: makeFakeFullOffer({ id: '1', bedrooms: 3, maxAdults: 4 }) },
    });

    expect(container.querySelector('.offer__feature--bedrooms')).toHaveTextContent('3 Bedrooms');
    expect(container.querySelector('.offer__feature--adults')).toHaveTextContent('Max 4 adults');
  });

  it('should render singular forms for bedrooms and adults', () => {
    const { container } = renderOffer({
      data: { currentOffer: makeFakeFullOffer({ id: '1', bedrooms: 1, maxAdults: 1 }) },
    });

    expect(container.querySelector('.offer__feature--bedrooms')).toHaveTextContent('1 Bedroom');
    expect(container.querySelector('.offer__feature--bedrooms')).not.toHaveTextContent('1 Bedrooms');
    expect(container.querySelector('.offer__feature--adults')).toHaveTextContent('Max 1 adult');
    expect(container.querySelector('.offer__feature--adults')).not.toHaveTextContent('Max 1 adults');
  });

  it('should render the exact rating value without rounding', () => {
    const { container } = renderOffer({
      data: { currentOffer: makeFakeFullOffer({ id: '1', rating: 4.8 }) },
    });

    expect(container.querySelector('.offer__rating-value')).toHaveTextContent('4.8');
  });

  it.each([
    [3.1, '60%'],
    [4.5, '100%'],
    [4.8, '100%'],
    [4, '80%'],
  ])('should render rating %s as stars width %s', (rating, width) => {
    const { container } = renderOffer({
      data: { currentOffer: makeFakeFullOffer({ id: '1', rating }) },
    });

    expect(container.querySelector('.offer__stars span')).toHaveStyle({ width });
  });

  it('should render pro host with the pro avatar and the pro status', () => {
    const { container } = renderOffer({
      data: {
        currentOffer: makeFakeFullOffer({
          id: '1',
          host: { name: 'Angelina', avatarUrl: 'img/avatar-angelina.jpg', isPro: true },
        }),
      },
    });

    expect(container.querySelector('.offer__avatar-wrapper--pro')).not.toBeNull();
    expect(container.querySelector('.offer__user-status')).toHaveTextContent('Pro');
  });

  it('should not render pro marks for a regular host', () => {
    const { container } = renderOffer({
      data: {
        currentOffer: makeFakeFullOffer({
          id: '1',
          host: { name: 'Angelina', avatarUrl: 'img/avatar-angelina.jpg', isPro: false },
        }),
      },
    });

    expect(container.querySelector('.offer__avatar-wrapper--pro')).toBeNull();
    expect(container.querySelector('.offer__user-status')).toBeNull();
  });

  it('should render the total number of reviews but only 10 of them', () => {
    const reviews = Array.from({ length: 12 }, (_, index) =>
      makeFakeReview({ id: String(index), date: `2019-05-${String(index + 1).padStart(2, '0')}T12:00:00.000Z` })
    );

    const { container } = renderOffer({ data: { reviews } });

    expect(container.querySelector('.reviews__amount')).toHaveTextContent('12');
    expect(container.querySelectorAll('.reviews__item')).toHaveLength(10);
  });

  it('should render at most 3 nearby offers and pass them with the current offer to the map', () => {
    const nearbyOffers = Array.from({ length: 4 }, (_, index) =>
      makeFakeOffer({ id: String(10 + index) })
    );

    const { container } = renderOffer({ data: { nearbyOffers } });

    expect(container.querySelectorAll('.near-places__card')).toHaveLength(3);
    expect(screen.getByTestId('map')).toHaveAttribute('data-offers', '4');
  });

  it('should select the current offer on the map and keep it when nearby cards are hovered', () => {
    const nearbyOffers = [makeFakeOffer({ id: '10' }), makeFakeOffer({ id: '11' })];

    const { container } = renderOffer({ data: { nearbyOffers } });
    const [firstNearbyCard] = Array.from(container.querySelectorAll('.near-places__card'));

    expect(screen.getByTestId('map')).toHaveAttribute('data-selected', '1');

    fireEvent.mouseEnter(firstNearbyCard);

    expect(screen.getByTestId('map')).toHaveAttribute('data-selected', '1');
  });

  it('should render review form for authorized user', () => {
    renderOffer({ status: AuthorizationStatus.Auth });

    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('should not render review form for unauthorized user', () => {
    renderOffer({ status: AuthorizationStatus.NoAuth });

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('should dispatch changeFavoriteStatusAction with status 1 when authorized user clicks on bookmark', () => {
    const { dispatchedActions } = renderOffer({ status: AuthorizationStatus.Auth });

    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));

    const pendingAction = dispatchedActions.find(
      ({ type }) => type === changeFavoriteStatusAction.pending.type
    ) as ReturnType<typeof changeFavoriteStatusAction.pending>;
    expect(pendingAction.meta.arg).toEqual({ offerId: '1', status: 1 });
  });

  it('should dispatch changeFavoriteStatusAction with status 0 for an offer that is already in bookmarks', () => {
    const { dispatchedActions } = renderOffer({
      status: AuthorizationStatus.Auth,
      data: { currentOffer: makeFakeFullOffer({ id: '1', isFavorite: true }) },
    });

    fireEvent.click(screen.getByRole('button', { name: 'In bookmarks' }));

    const pendingAction = dispatchedActions.find(
      ({ type }) => type === changeFavoriteStatusAction.pending.type
    ) as ReturnType<typeof changeFavoriteStatusAction.pending>;
    expect(pendingAction.meta.arg).toEqual({ offerId: '1', status: 0 });
  });

  it('should redirect unauthorized user to the login page when bookmark is clicked', () => {
    const { dispatchedActions } = renderOffer({ status: AuthorizationStatus.NoAuth });

    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));

    expect(screen.getByText('Login stub')).toBeInTheDocument();
    expect(extractActionsTypes(dispatchedActions)).not.toContain(
      changeFavoriteStatusAction.pending.type
    );
  });
});
