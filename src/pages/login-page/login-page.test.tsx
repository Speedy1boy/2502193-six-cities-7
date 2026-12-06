import { fireEvent, render, screen } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { APIRoute, AppRoute, AuthorizationStatus } from '../../const';
import { createAPI } from '../../services/api';
import { loginAction } from '../../store/api-actions';
import { createMockStore, makeFakeState, makeFakeUser } from '../../utils/mocks';
import LoginPage from './login-page';

vi.mock('../../services/token');

const renderLogin = (status: AuthorizationStatus) => {
  const api = createAPI();
  const mockAPI = new MockAdapter(api);
  const user = makeFakeUser();
  mockAPI.onPost(APIRoute.Login).reply(200, user);
  mockAPI.onGet().reply(200, []);
  const { store, dispatchedActions } = createMockStore(
    makeFakeState({
      user: {
        authorizationStatus: status,
        userData: status === AuthorizationStatus.Auth ? user : null,
      },
    }),
    api
  );

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[AppRoute.Login]}>
        <Routes>
          <Route path={AppRoute.Main} element={<h1>Main stub</h1>} />
          <Route path={AppRoute.Login} element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return { dispatchedActions };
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

  it('should dispatch loginAction with entered credentials and navigate to the main page', async () => {
    const { dispatchedActions } = renderLogin(AuthorizationStatus.NoAuth);

    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'user@mail.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'abc123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Main stub')).toBeInTheDocument();
    const pendingAction = dispatchedActions.find(
      ({ type }) => type === loginAction.pending.type
    ) as ReturnType<typeof loginAction.pending>;
    expect(pendingAction.meta.arg).toEqual({ email: 'user@mail.com', password: 'abc123' });
  });

  it('should not dispatch loginAction when password does not contain a digit', () => {
    const { dispatchedActions } = renderLogin(AuthorizationStatus.NoAuth);

    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'user@mail.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'abcdef' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(dispatchedActions).toHaveLength(0);
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
  });
});
