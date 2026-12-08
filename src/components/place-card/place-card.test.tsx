import { fireEvent, render, screen } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoute, AuthorizationStatus } from '../../const';
import { createAPI } from '../../services/api';
import { changeFavoriteStatusAction } from '../../store/api-actions';
import { Offer } from '../../types/offer';
import {
  createMockStore,
  extractActionsTypes,
  makeFakeFullOffer,
  makeFakeOffer,
  makeFakeState,
  makeFakeUser,
} from '../../utils/mocks';
import PlaceCard from './place-card';

type Options = {
  offer?: Offer;
  cardType?: 'cities' | 'near-places' | 'favorites';
  status?: AuthorizationStatus;
  onMouseEnter?: (id: string) => void;
  onMouseLeave?: () => void;
};

const renderCard = ({
  offer = makeFakeOffer(),
  cardType,
  status = AuthorizationStatus.NoAuth,
  onMouseEnter,
  onMouseLeave,
}: Options = {}) => {
  const api = createAPI();
  const mockAPI = new MockAdapter(api);
  mockAPI.onAny().reply(200, makeFakeFullOffer());

  const { store, dispatchedActions } = createMockStore(
    makeFakeState({
      user: {
        authorizationStatus: status,
        userData: status === AuthorizationStatus.Auth ? makeFakeUser() : null,
      },
    }),
    api
  );

  const { container } = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[AppRoute.Main]}>
        <Routes>
          <Route
            path={AppRoute.Main}
            element={
              <PlaceCard
                offer={offer}
                cardType={cardType}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
              />
            }
          />
          <Route path={AppRoute.Login} element={<h1>Login stub</h1>} />
          <Route path={AppRoute.Offer} element={<h1>Offer stub</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return { container, dispatchedActions };
};

describe('Component: PlaceCard', () => {
  it('should render title, price and capitalized type', () => {
    renderCard({ offer: makeFakeOffer({ title: 'Nice place', price: 150, type: 'room' }) });

    expect(screen.getByText('Nice place')).toBeInTheDocument();
    expect(screen.getByText('€150')).toBeInTheDocument();
    expect(screen.getByText('Room')).toBeInTheDocument();
  });

  it('should render preview image with the title as alt text', () => {
    renderCard({ offer: makeFakeOffer({ title: 'Nice place', previewImage: 'img/room.jpg' }) });

    const image = screen.getByRole('img', { name: 'Nice place' });

    expect(image).toHaveAttribute('src', 'img/room.jpg');
  });

  it('should render premium mark only for premium offers', () => {
    const { container } = renderCard({ offer: makeFakeOffer({ isPremium: true }) });

    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(container.querySelector('.place-card__mark')).not.toBeNull();
  });

  it('should not render premium mark for regular offers', () => {
    renderCard({ offer: makeFakeOffer({ isPremium: false }) });

    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('should link the image and the title to the offer page', () => {
    renderCard({ offer: makeFakeOffer({ id: '42' }) });

    const links = screen.getAllByRole('link');

    expect(links).toHaveLength(2);
    links.forEach((link) => expect(link).toHaveAttribute('href', '/offer/42'));
  });

  it('should navigate to the offer page when the title is clicked', () => {
    renderCard({ offer: makeFakeOffer({ id: '42', title: 'Nice place' }) });

    fireEvent.click(screen.getByText('Nice place'));

    expect(screen.getByText('Offer stub')).toBeInTheDocument();
  });

  it.each([
    [3.1, '60%'],
    [4.5, '100%'],
    [4, '80%'],
    [0, '0%'],
    [5.4, '100%'],
  ])('should render rating %s as stars width %s', (rating, width) => {
    const { container } = renderCard({ offer: makeFakeOffer({ rating }) });

    expect(container.querySelector('.place-card__stars span')).toHaveStyle({ width });
  });

  it('should use cities classes by default', () => {
    const { container } = renderCard();

    expect(container.querySelector('.cities__card')).not.toBeNull();
    expect(container.querySelector('.cities__image-wrapper')).not.toBeNull();
  });

  it('should use near-places classes for the near-places type', () => {
    const { container } = renderCard({ cardType: 'near-places' });

    expect(container.querySelector('.near-places__card')).not.toBeNull();
    expect(container.querySelector('.near-places__image-wrapper')).not.toBeNull();
  });

  it('should use favorites classes and smaller image for the favorites type', () => {
    const { container } = renderCard({ cardType: 'favorites' });

    expect(container.querySelector('.favorites__card')).not.toBeNull();
    expect(container.querySelector('.favorites__card-info')).not.toBeNull();
    expect(screen.getByRole('img')).toHaveAttribute('width', '150');
  });

  it('should render active bookmark for a favorite offer', () => {
    const { container } = renderCard({ offer: makeFakeOffer({ isFavorite: true }) });

    expect(container.querySelector('.place-card__bookmark-button--active')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'In bookmarks' })).toBeInTheDocument();
  });

  it('should render inactive bookmark for a regular offer', () => {
    const { container } = renderCard({ offer: makeFakeOffer({ isFavorite: false }) });

    expect(container.querySelector('.place-card__bookmark-button--active')).toBeNull();
    expect(screen.getByRole('button', { name: 'To bookmarks' })).toBeInTheDocument();
  });

  it('should dispatch changeFavoriteStatusAction with status 1 when authorized user adds an offer', () => {
    const { dispatchedActions } = renderCard({
      offer: makeFakeOffer({ id: '7', isFavorite: false }),
      status: AuthorizationStatus.Auth,
    });

    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));

    const pendingAction = dispatchedActions.find(
      ({ type }) => type === changeFavoriteStatusAction.pending.type
    ) as ReturnType<typeof changeFavoriteStatusAction.pending>;
    expect(pendingAction.meta.arg).toEqual({ offerId: '7', status: 1 });
  });

  it('should dispatch changeFavoriteStatusAction with status 0 when authorized user removes an offer', () => {
    const { dispatchedActions } = renderCard({
      offer: makeFakeOffer({ id: '7', isFavorite: true }),
      status: AuthorizationStatus.Auth,
    });

    fireEvent.click(screen.getByRole('button', { name: 'In bookmarks' }));

    const pendingAction = dispatchedActions.find(
      ({ type }) => type === changeFavoriteStatusAction.pending.type
    ) as ReturnType<typeof changeFavoriteStatusAction.pending>;
    expect(pendingAction.meta.arg).toEqual({ offerId: '7', status: 0 });
  });

  it('should redirect unauthorized user to the login page without dispatching favorite action', () => {
    const { dispatchedActions } = renderCard({ status: AuthorizationStatus.NoAuth });

    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));

    expect(screen.getByText('Login stub')).toBeInTheDocument();
    expect(extractActionsTypes(dispatchedActions)).not.toContain(
      changeFavoriteStatusAction.pending.type
    );
  });

  it('should call onMouseEnter with the offer id and onMouseLeave on hover', () => {
    const onMouseEnter = vi.fn();
    const onMouseLeave = vi.fn();
    renderCard({ offer: makeFakeOffer({ id: '5' }), onMouseEnter, onMouseLeave });
    const card = screen.getByRole('article');

    fireEvent.mouseEnter(card);
    fireEvent.mouseLeave(card);

    expect(onMouseEnter).toHaveBeenCalledTimes(1);
    expect(onMouseEnter).toHaveBeenCalledWith('5');
    expect(onMouseLeave).toHaveBeenCalledTimes(1);
  });

  it('should not fail on hover when handlers are not provided', () => {
    renderCard();
    const card = screen.getByRole('article');

    fireEvent.mouseEnter(card);
    fireEvent.mouseLeave(card);

    expect(card).toBeInTheDocument();
  });
});
