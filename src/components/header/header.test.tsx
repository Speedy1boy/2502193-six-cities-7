import { fireEvent, render, screen } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { APIRoute, AppRoute, AuthorizationStatus } from '../../const';
import { createAPI } from '../../services/api';
import { logoutAction } from '../../store/api-actions';
import { withRouter, withStore } from '../../utils/mock-component';
import { createMockStore, makeFakeOffer, makeFakeState, makeFakeUser } from '../../utils/mocks';
import Header from './header';

vi.mock('../../services/token');

const renderAuthorizedHeader = () => {
  const api = createAPI();
  const mockAPI = new MockAdapter(api);
  mockAPI.onDelete(APIRoute.Logout).reply(204);
  mockAPI.onGet().reply(200, []);
  const { store, dispatchedActions } = createMockStore(
    makeFakeState({
      user: {
        authorizationStatus: AuthorizationStatus.Auth,
        userData: makeFakeUser({ email: 'user@mail.com' }),
      },
    }),
    api
  );

  render(
    <Provider store={store}>
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    </Provider>
  );

  return { dispatchedActions };
};

describe('Component: Header', () => {
  it('should render sign in link for unauthorized user', () => {
    const state = makeFakeState({ user: { authorizationStatus: AuthorizationStatus.NoAuth } });
    const { component } = withStore(withRouter(<Header />), state);

    render(component);

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', AppRoute.Login);
    expect(screen.queryByText('Sign out')).not.toBeInTheDocument();
  });

  it('should render email, favorites count and sign out for authorized user', () => {
    const user = makeFakeUser({ email: 'user@mail.com' });
    const state = makeFakeState({
      user: { authorizationStatus: AuthorizationStatus.Auth, userData: user },
      data: {
        favoriteOffers: [
          makeFakeOffer({ id: '1', isFavorite: true }),
          makeFakeOffer({ id: '2', isFavorite: true }),
        ],
      },
    });
    const { component } = withStore(withRouter(<Header />), state);

    render(component);

    expect(screen.getByText('user@mail.com')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Sign out')).toBeInTheDocument();
    expect(screen.queryByText('Sign in')).not.toBeInTheDocument();
  });

  it('should link the user email to the favorites page', () => {
    renderAuthorizedHeader();

    expect(screen.getByText('user@mail.com').closest('a')).toHaveAttribute('href', AppRoute.Favorites);
  });

  it('should link the logo to the main page', () => {
    const { component } = withStore(withRouter(<Header />));

    render(component);

    expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveAttribute('href', AppRoute.Main);
  });

  it('should mark the logo as active only on the main page', () => {
    const { component } = withStore(withRouter(<Header isMainPage />));

    const { unmount } = render(component);

    expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveClass('header__logo-link--active');

    unmount();

    const { component: otherComponent } = withStore(withRouter(<Header />));

    render(otherComponent);

    expect(screen.getByRole('link', { name: '6 cities logo' })).not.toHaveClass(
      'header__logo-link--active'
    );
  });

  it('should dispatch logoutAction when sign out is clicked', () => {
    const { dispatchedActions } = renderAuthorizedHeader();

    fireEvent.click(screen.getByText('Sign out'));

    expect(dispatchedActions[0].type).toBe(logoutAction.pending.type);
  });
});
