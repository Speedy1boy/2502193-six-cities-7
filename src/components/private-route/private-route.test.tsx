import { render, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoute, AuthorizationStatus } from '../../const';
import { withRouter, withStore } from '../../utils/mock-component';
import { makeFakeState, makeFakeUser } from '../../utils/mocks';
import PrivateRoute from './private-route';

const renderPrivate = (status: AuthorizationStatus) => {
  const { component } = withStore(
    <Routes>
      <Route path={AppRoute.Login} element={<h1>Login stub</h1>} />
      <Route
        path={AppRoute.Favorites}
        element={
          <PrivateRoute>
            <h1>Private content</h1>
          </PrivateRoute>
        }
      />
    </Routes>,
    makeFakeState({
      user: {
        authorizationStatus: status,
        userData: status === AuthorizationStatus.Auth ? makeFakeUser() : null,
      },
    })
  );

  render(withRouter(component, [AppRoute.Favorites]));
};

describe('PrivateRoute', () => {
  it('should render children for authorized user', () => {
    renderPrivate(AuthorizationStatus.Auth);

    expect(screen.getByText('Private content')).toBeInTheDocument();
  });

  it('should redirect unauthorized user to the login page', () => {
    renderPrivate(AuthorizationStatus.NoAuth);

    expect(screen.getByText('Login stub')).toBeInTheDocument();
    expect(screen.queryByText('Private content')).not.toBeInTheDocument();
  });
});
