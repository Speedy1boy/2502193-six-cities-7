import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { withRouter, withStore } from '../../utils/mock-component';
import { makeFakeOffer } from '../../utils/mocks';
import OffersList from './offers-list';

describe('Component: OffersList interactions', () => {
  it('should call onListItemHover with offer id when a card is hovered', () => {
    const onListItemHover = vi.fn();
    const offers = [makeFakeOffer({ id: '1' }), makeFakeOffer({ id: '2' })];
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
      withRouter(<OffersList offers={[makeFakeOffer({ id: '1' })]} onListItemHover={onListItemHover} />)
    );

    render(component);
    fireEvent.mouseLeave(screen.getByRole('article'));

    expect(onListItemHover).toHaveBeenCalledTimes(1);
    expect(onListItemHover).toHaveBeenCalledWith(null);
  });

  it('should not fail when onListItemHover is not passed', () => {
    const { component } = withStore(withRouter(<OffersList offers={[makeFakeOffer()]} />));

    render(component);
    fireEvent.mouseEnter(screen.getByRole('article'));
    fireEvent.mouseLeave(screen.getByRole('article'));

    expect(screen.getByRole('article')).toBeInTheDocument();
  });

  it('should render cards and list with near-places class names', () => {
    const { component } = withStore(
      withRouter(<OffersList offers={[makeFakeOffer()]} cardType="near-places" />)
    );

    const { container } = render(component);

    expect(container.querySelector('.near-places__list')).not.toBeNull();
    expect(screen.getByRole('article')).toHaveClass('near-places__card');
  });
});
