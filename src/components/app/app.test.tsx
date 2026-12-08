import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppRoute, AuthorizationStatus } from '../../const';
import { withStore } from '../../utils/mock-component';
import { makeFakeState } from '../../utils/mocks';
import App from './app';

vi.mock('../../pages/main-page/main-page', () => ({
  default: () => <div>Main page stub</div>,
}));

vi.mock('../../pages/login-page/login-page', () => ({
  default: () => <div>Login page stub</div>,
}));

vi.mock('../../pages/favorites-page/favorites-page', () => ({
  default: () => <div>Favorites page stub</div>,
}));

vi.mock('../../pages/offer-page/offer-page', () => ({
  default: () => <div>Offer page stub</div>,
}));

vi.mock('../../pages/not-found-page/not-found-page', () => ({
  default: () => <div>Not found page stub</div>,
}));

describe('Application routing', () => {
  const renderApp = (route: string, authorizationStatus: AuthorizationStatus) => {
    window.history.pushState({}, '', route);
    const state = makeFakeState({ user: { authorizationStatus } });
    const { component } = withStore(<App />, state);

    render(component);
  };

  it('should render main page for "/" route', () => {
    renderApp(AppRoute.Main, AuthorizationStatus.NoAuth);

    expect(screen.getByText('Main page stub')).toBeInTheDocument();
  });

  it('should render login page for "/login" route', () => {
    renderApp(AppRoute.Login, AuthorizationStatus.NoAuth);

    expect(screen.getByText('Login page stub')).toBeInTheDocument();
  });

  it('should render offer page for "/offer/:id" route', () => {
    renderApp('/offer/1', AuthorizationStatus.NoAuth);

    expect(screen.getByText('Offer page stub')).toBeInTheDocument();
  });

  it('should render favorites page for authorized user', () => {
    renderApp(AppRoute.Favorites, AuthorizationStatus.Auth);

    expect(screen.getByText('Favorites page stub')).toBeInTheDocument();
  });

  it('should redirect unauthorized user from favorites page to login page', () => {
    renderApp(AppRoute.Favorites, AuthorizationStatus.NoAuth);

    expect(screen.getByText('Login page stub')).toBeInTheDocument();
    expect(screen.queryByText('Favorites page stub')).not.toBeInTheDocument();
  });

  it('should render not found page for "/404" route', () => {
    renderApp(AppRoute.NotFound, AuthorizationStatus.NoAuth);

    expect(screen.getByText('Not found page stub')).toBeInTheDocument();
  });

  it('should redirect an unknown route to the not found page', () => {
    renderApp('/some/unknown/route', AuthorizationStatus.NoAuth);

    expect(screen.getByText('Not found page stub')).toBeInTheDocument();
    expect(window.location.pathname).toBe(AppRoute.NotFound);
  });

  it('should render spinner instead of pages while authorization status is unknown', () => {
    renderApp(AppRoute.Main, AuthorizationStatus.Unknown);

    expect(screen.getByText('Loading offers...')).toBeInTheDocument();
    expect(screen.queryByText('Main page stub')).not.toBeInTheDocument();
  });
});
