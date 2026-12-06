import { render, screen, within } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { APIRoute, AppRoute, AuthorizationStatus, CITIES } from '../../const';
import { createAPI } from '../../services/api';
import { fetchFavoritesAction } from '../../store/api-actions';
import { Offer } from '../../types/offer';
import { createMockStore, makeFakeOffer, makeFakeState, makeFakeUser } from '../../utils/mocks';
import FavoritesPage from './favorites-page';

const renderFavorites = (favoriteOffers: Offer[]) => {
  const api = createAPI();
  const mockAPI = new MockAdapter(api);
  mockAPI.onGet(APIRoute.Favorite).reply(200, favoriteOffers);
  const { store, dispatchedActions } = createMockStore(
    makeFakeState({
      data: { favoriteOffers },
      user: { authorizationStatus: AuthorizationStatus.Auth, userData: makeFakeUser() },
    }),
    api
  );

  const { container } = render(
    <Provider store={store}>
      <MemoryRouter>
        <FavoritesPage />
      </MemoryRouter>
    </Provider>
  );

  return { container, dispatchedActions };
};

describe('Page: FavoritesPage', () => {
  it('should render empty state when there are no favorite offers', () => {
    const { container } = renderFavorites([]);

    expect(screen.getByText('Nothing yet saved.')).toBeInTheDocument();
    expect(screen.queryByText('Saved listing')).not.toBeInTheDocument();
    expect(container.querySelector('.page--favorites-empty')).not.toBeNull();
  });

  it('should render favorite offers grouped by city', () => {
    const { container } = renderFavorites([
      makeFakeOffer({ id: '1', isFavorite: true }),
      makeFakeOffer({ id: '2', isFavorite: true }),
      makeFakeOffer({ id: '3', isFavorite: true, city: CITIES[1] }),
    ]);

    const parisGroup = screen
      .getByRole('link', { name: 'Paris' })
      .closest('.favorites__locations-items') as HTMLElement;
    const cologneGroup = screen
      .getByRole('link', { name: 'Cologne' })
      .closest('.favorites__locations-items') as HTMLElement;

    expect(screen.getByText('Saved listing')).toBeInTheDocument();
    expect(container.querySelectorAll('.favorites__locations-items')).toHaveLength(2);
    expect(within(parisGroup).getAllByRole('article')).toHaveLength(2);
    expect(within(cologneGroup).getAllByRole('article')).toHaveLength(1);
  });

  it('should link city names to the main page', () => {
    renderFavorites([makeFakeOffer({ id: '1', isFavorite: true })]);

    expect(screen.getByRole('link', { name: 'Paris' })).toHaveAttribute('href', AppRoute.Main);
  });

  it('should dispatch fetchFavoritesAction on mount', () => {
    const { dispatchedActions } = renderFavorites([]);

    expect(dispatchedActions.map(({ type }) => type)).toContain(fetchFavoritesAction.pending.type);
  });
});
