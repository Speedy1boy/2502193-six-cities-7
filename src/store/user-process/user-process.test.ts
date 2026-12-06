import { describe, expect, it } from 'vitest';
import { AuthorizationStatus } from '../../const';
import { UserProcess } from '../../types/state';
import { makeFakeUser } from '../../utils/mocks';
import { checkAuthAction, loginAction, logoutAction } from '../api-actions';
import { userProcess } from './user-process';

describe('userProcess slice', () => {
  const initialState: UserProcess = {
    authorizationStatus: AuthorizationStatus.Unknown,
    userData: null,
  };
  const authData = { email: 'oliver.conner@gmail.com', password: 'pass1' };
  const user = makeFakeUser();

  it('should return initial state with empty action', () => {
    const result = userProcess.reducer(undefined, { type: '' });

    expect(result).toEqual(initialState);
  });

  it('should return current state with unknown action', () => {
    const result = userProcess.reducer(initialState, { type: 'UNKNOWN_ACTION' });

    expect(result).toEqual(initialState);
  });

  it('should set "Auth" status and user data with "checkAuthAction.fulfilled"', () => {
    const result = userProcess.reducer(initialState, checkAuthAction.fulfilled(user, '', undefined));

    expect(result).toEqual({
      authorizationStatus: AuthorizationStatus.Auth,
      userData: user,
    });
  });

  it('should set "NoAuth" status and reset user data with "checkAuthAction.rejected"', () => {
    const state: UserProcess = { authorizationStatus: AuthorizationStatus.Auth, userData: user };

    const result = userProcess.reducer(state, checkAuthAction.rejected(null, '', undefined));

    expect(result).toEqual({
      authorizationStatus: AuthorizationStatus.NoAuth,
      userData: null,
    });
  });

  it('should set "Auth" status and user data with "loginAction.fulfilled"', () => {
    const result = userProcess.reducer(initialState, loginAction.fulfilled(user, '', authData));

    expect(result).toEqual({
      authorizationStatus: AuthorizationStatus.Auth,
      userData: user,
    });
  });

  it('should set "NoAuth" status and reset user data with "loginAction.rejected"', () => {
    const result = userProcess.reducer(initialState, loginAction.rejected(null, '', authData));

    expect(result).toEqual({
      authorizationStatus: AuthorizationStatus.NoAuth,
      userData: null,
    });
  });

  it('should set "NoAuth" status and reset user data with "logoutAction.fulfilled"', () => {
    const state: UserProcess = { authorizationStatus: AuthorizationStatus.Auth, userData: user };

    const result = userProcess.reducer(state, logoutAction.fulfilled(undefined, '', undefined));

    expect(result).toEqual({
      authorizationStatus: AuthorizationStatus.NoAuth,
      userData: null,
    });
  });
});
