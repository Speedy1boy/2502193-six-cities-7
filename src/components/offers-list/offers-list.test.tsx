import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { withRouter, withStore } from '../../utils/mock-component';
import { makeFakeOffer } from '../../utils/mocks';
import OffersList from './offers-list';

describe('Component: OffersList', () => {
  const offers = [
    makeFakeOffer({ id: '1', title: 'First offer' }),
    makeFakeOffer({ id: '2', title: 'Second offer' }),
    makeFakeOffer({ id: '3', title: 'Third offer' }),
  ];

  it('should render a card for every offer', () => {
    const { component } = withStore(withRouter(<OffersList offers={offers} />));

    render(component);

    expect(screen.getAllByRole('article')).toHaveLength(3);
    offers.forEach((offer) => {
      expect(screen.getByRole('heading', { name: offer.title })).toBeInTheDocument();
    });
  });

  it('should render nothing when offers list is empty', () => {
    const { component } = withStore(withRouter(<OffersList offers={[]} />));

    render(component);

    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('should use near places class names for near places card type', () => {
    const { component } = withStore(
      withRouter(<OffersList offers={offers} cardType="near-places" />)
    );

    const { container } = render(component);

    expect(container.querySelector('.near-places__list')).not.toBeNull();
    screen.getAllByRole('article').forEach((card) => {
      expect(card).toHaveClass('near-places__card');
    });
  });

  it('should call onListItemHover with offer id when a card is hovered', () => {
    const onListItemHover = vi.fn();
    const { component } = withStore(
      withRouter(<OffersList offers={offers} onListItemHover={onListItemHover} />)
    );

    render(component);

    fireEvent.mouseEnter(screen.getAllByRole('article')[1]);

    expect(onListItemHover).toHaveBeenCalledTimes(1);
    expect(onListItemHover).toHaveBeenCalledWith('2');
  });

  it('should call onListItemHover with null when the pointer leaves a card', () => {
    const onListItemHover = vi.fn();
    const { component } = withStore(
      withRouter(<OffersList offers={[offers[0]]} onListItemHover={onListItemHover} />)
    );

    render(component);

    fireEvent.mouseLeave(screen.getByRole('article'));

    expect(onListItemHover).toHaveBeenCalledTimes(1);
    expect(onListItemHover).toHaveBeenCalledWith(null);
  });

  it('should not fail when onListItemHover is not passed', () => {
    const { component } = withStore(withRouter(<OffersList offers={[offers[0]]} />));

    render(component);

    fireEvent.mouseEnter(screen.getByRole('article'));
    fireEvent.mouseLeave(screen.getByRole('article'));

    expect(screen.getByRole('article')).toBeInTheDocument();
  });
});
