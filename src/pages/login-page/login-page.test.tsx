import { render, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoute, AuthorizationStatus } from '../../const';
import { withRouter, withStore } from '../../utils/mock-component';
import { makeFakeState, makeFakeUser } from '../../utils/mocks';
import LoginPage from './login-page';

const renderLogin = (status: AuthorizationStatus) => {
  const { component } = withStore(
    <Routes>
      <Route path={AppRoute.Main} element={<h1>Main stub</h1>} />
      <Route path={AppRoute.Login} element={<LoginPage />} />
    </Routes>,
    makeFakeState({
      user: {
        authorizationStatus: status,
        userData: status === AuthorizationStatus.Auth ? makeFakeUser() : null,
      },
    })
  );

  render(withRouter(component, [AppRoute.Login]));
};

describe('LoginPage', () => {
  it('should render login form for unauthorized user', () => {
    renderLogin(AuthorizationStatus.NoAuth);

    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('should redirect authorized user to the main page', () => {
    renderLogin(AuthorizationStatus.Auth);

    expect(screen.getByText('Main stub')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Email')).not.toBeInTheDocument();
  });
});
