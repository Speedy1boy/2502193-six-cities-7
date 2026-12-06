import { renderHook } from '@testing-library/react';
import { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { AuthorizationStatus, CITIES, NameSpace } from '../const';
import { changeCity } from '../store/app-process/app-process';
import { selectCurrentCity } from '../store/app-process/selectors';
import { createMockStore, extractActionsTypes, makeFakeState } from '../utils/mocks';
import { useAppDispatch, useAppSelector } from './index';

const createWrapper = (store: ReturnType<typeof createMockStore>['store']) =>
  function Wrapper({ children }: { children: ReactNode }): JSX.Element {
    return <Provider store={store}>{children}</Provider>;
  };

describe('Hooks', () => {
  describe('useAppSelector', () => {
    it('should return the value selected by a selector function', () => {
      const { store } = createMockStore(makeFakeState({ app: { city: CITIES[2] } }));

      const { result } = renderHook(() => useAppSelector(selectCurrentCity), {
        wrapper: createWrapper(store),
      });

      expect(result.current).toEqual(CITIES[2]);
    });

    it('should return the value selected by an inline selector', () => {
      const { store } = createMockStore(
        makeFakeState({ user: { authorizationStatus: AuthorizationStatus.Auth } })
      );

      const { result } = renderHook(
        () => useAppSelector((state) => state[NameSpace.User].authorizationStatus),
        { wrapper: createWrapper(store) }
      );

      expect(result.current).toBe(AuthorizationStatus.Auth);
    });
  });

  describe('useAppDispatch', () => {
    it('should return a dispatch function that sends actions to the store', () => {
      const { store, dispatchedActions } = createMockStore();

      const { result } = renderHook(() => useAppDispatch(), {
        wrapper: createWrapper(store),
      });
      result.current(changeCity(CITIES[1]));

      expect(extractActionsTypes(dispatchedActions)).toEqual([changeCity.type]);
    });
  });
});
