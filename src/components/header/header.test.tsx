import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppRoute, AuthorizationStatus } from '../../const';
import { withRouter, withStore } from '../../utils/mock-component';
import { makeFakeOffer, makeFakeState, makeFakeUser } from '../../utils/mocks';
import Header from './header';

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
});
