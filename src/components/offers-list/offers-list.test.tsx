import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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

  it('should use near places class for near places card type', () => {
    const { component } = withStore(
      withRouter(<OffersList offers={offers} cardType="near-places" />)
    );

    render(component);

    screen.getAllByRole('article').forEach((card) => {
      expect(card).toHaveClass('near-places__card');
    });
  });
});
