import { fireEvent, render, screen } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoute, AuthorizationStatus } from '../../const';
import { createAPI } from '../../services/api';
import { changeFavoriteStatusAction } from '../../store/api-actions';
import { Offer } from '../../types/offer';
import { withRouter, withStore } from '../../utils/mock-component';
import {
  createMockStore,
  makeFakeFullOffer,
  makeFakeOffer,
  makeFakeState,
  makeFakeUser,
} from '../../utils/mocks';
import PlaceCard from './place-card';

type Handlers = {
  onMouseEnter?: (id: string) => void;
  onMouseLeave?: () => void;
};

const renderCard = (offer: Offer, status: AuthorizationStatus, handlers: Handlers = {}) => {
  const api = createAPI();
  const mockAPI = new MockAdapter(api);
  mockAPI.onPost().reply(200, makeFakeFullOffer({ id: offer.id, isFavorite: !offer.isFavorite }));
  const { store, dispatchedActions } = createMockStore(
    makeFakeState({
      user: {
        authorizationStatus: status,
        userData: status === AuthorizationStatus.Auth ? makeFakeUser() : null,
      },
    }),
    api
  );

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[AppRoute.Main]}>
        <Routes>
          <Route path={AppRoute.Main} element={<PlaceCard offer={offer} {...handlers} />} />
          <Route path={AppRoute.Login} element={<h1>Login stub</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return { dispatchedActions };
};

describe('Component: PlaceCard', () => {
  it('should render title, price, type and links to offer page', () => {
    const offer = makeFakeOffer({ id: '15', title: 'Cozy flat', price: 150, type: 'room' });
    const { component } = withStore(withRouter(<PlaceCard offer={offer} />));

    render(component);

    expect(screen.getByText('€150')).toBeInTheDocument();
    expect(screen.getByText('room')).toBeInTheDocument();
    screen.getAllByRole('link', { name: 'Cozy flat' }).forEach((link) => {
      expect(link).toHaveAttribute('href', '/offer/15');
    });
  });

  it('should render premium mark only for premium offers', () => {
    const { component: premiumComponent } = withStore(
      withRouter(<PlaceCard offer={makeFakeOffer({ isPremium: true })} />)
    );

    const { unmount } = render(premiumComponent);

    expect(screen.getByText('Premium')).toBeInTheDocument();

    unmount();

    const { component: regularComponent } = withStore(
      withRouter(<PlaceCard offer={makeFakeOffer({ isPremium: false })} />)
    );

    render(regularComponent);

    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('should render active bookmark button for favorite offer', () => {
    const { component } = withStore(
      withRouter(<PlaceCard offer={makeFakeOffer({ isFavorite: true })} />)
    );

    render(component);

    expect(screen.getByRole('button', { name: 'In bookmarks' })).toHaveClass(
      'place-card__bookmark-button--active'
    );
  });

  it('should render inactive bookmark button for not favorite offer', () => {
    const { component } = withStore(
      withRouter(<PlaceCard offer={makeFakeOffer({ isFavorite: false })} />)
    );

    render(component);

    expect(screen.getByRole('button', { name: 'To bookmarks' })).not.toHaveClass(
      'place-card__bookmark-button--active'
    );
  });

  it('should round rating to the nearest integer star', () => {
    const { component } = withStore(
      withRouter(<PlaceCard offer={makeFakeOffer({ rating: 4.5 })} />)
    );

    render(component);

    expect(screen.getByText('Rating').previousElementSibling).toHaveStyle({ width: '100%' });
  });

  it('should use card type for class names', () => {
    const { component } = withStore(
      withRouter(<PlaceCard offer={makeFakeOffer()} cardType="near-places" />)
    );

    render(component);

    expect(screen.getByRole('article')).toHaveClass('near-places__card');
  });

  it('should render smaller image for favorites card type', () => {
    const { component } = withStore(
      withRouter(<PlaceCard offer={makeFakeOffer({ title: 'Saved flat' })} cardType="favorites" />)
    );

    render(component);

    expect(screen.getByRole('article')).toHaveClass('favorites__card');
    expect(screen.getByAltText('Saved flat')).toHaveAttribute('width', '150');
    expect(screen.getByAltText('Saved flat')).toHaveAttribute('height', '110');
  });

  it('should limit rating width to 100%', () => {
    const { component } = withStore(<PlaceCard offer={makeFakeOffer({ rating: 7 })} />);

    const { container } = render(withRouter(component));

    expect(container.querySelector('.place-card__stars span')).toHaveStyle({ width: '100%' });
  });

  it('should dispatch changeFavoriteStatusAction with status 1 when authorized user adds an offer to bookmarks', () => {
    const { dispatchedActions } = renderCard(
      makeFakeOffer({ id: '1', isFavorite: false }),
      AuthorizationStatus.Auth
    );

    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));

    const pendingAction = dispatchedActions[0] as ReturnType<typeof changeFavoriteStatusAction.pending>;
    expect(pendingAction.type).toBe(changeFavoriteStatusAction.pending.type);
    expect(pendingAction.meta.arg).toEqual({ offerId: '1', status: 1 });
  });

  it('should dispatch changeFavoriteStatusAction with status 0 when authorized user removes an offer from bookmarks', () => {
    const { dispatchedActions } = renderCard(
      makeFakeOffer({ id: '1', isFavorite: true }),
      AuthorizationStatus.Auth
    );

    fireEvent.click(screen.getByRole('button', { name: 'In bookmarks' }));

    const pendingAction = dispatchedActions[0] as ReturnType<typeof changeFavoriteStatusAction.pending>;
    expect(pendingAction.type).toBe(changeFavoriteStatusAction.pending.type);
    expect(pendingAction.meta.arg).toEqual({ offerId: '1', status: 0 });
  });

  it('should redirect to the login page and dispatch nothing when unauthorized user clicks on bookmark', () => {
    const { dispatchedActions } = renderCard(makeFakeOffer(), AuthorizationStatus.NoAuth);

    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));

    expect(screen.getByText('Login stub')).toBeInTheDocument();
    expect(dispatchedActions).toHaveLength(0);
  });

  it('should call onMouseEnter with offer id when the card is hovered', () => {
    const onMouseEnter = vi.fn();
    renderCard(makeFakeOffer({ id: '7' }), AuthorizationStatus.NoAuth, { onMouseEnter });

    fireEvent.mouseEnter(screen.getByRole('article'));

    expect(onMouseEnter).toHaveBeenCalledTimes(1);
    expect(onMouseEnter).toHaveBeenCalledWith('7');
  });

  it('should call onMouseLeave when the pointer leaves the card', () => {
    const onMouseLeave = vi.fn();
    renderCard(makeFakeOffer(), AuthorizationStatus.NoAuth, { onMouseLeave });

    fireEvent.mouseLeave(screen.getByRole('article'));

    expect(onMouseLeave).toHaveBeenCalledTimes(1);
  });

  it('should not fail when hover handlers are not passed', () => {
    renderCard(makeFakeOffer(), AuthorizationStatus.NoAuth);

    fireEvent.mouseEnter(screen.getByRole('article'));
    fireEvent.mouseLeave(screen.getByRole('article'));

    expect(screen.getByRole('article')).toBeInTheDocument();
  });
});
