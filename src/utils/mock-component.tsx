import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { State } from '../types/state';
import { createMockStore, makeFakeState } from './mocks';

export const withRouter = (component: JSX.Element, initialEntries: string[] = ['/']): JSX.Element => (
  <MemoryRouter initialEntries={initialEntries}>
    {component}
  </MemoryRouter>
);

export const withStore = (component: JSX.Element, state: State = makeFakeState()) => {
  const { store, dispatchedActions } = createMockStore(state);

  return {
    component: <Provider store={store}>{component}</Provider>,
    store,
    dispatchedActions,
  };
};
