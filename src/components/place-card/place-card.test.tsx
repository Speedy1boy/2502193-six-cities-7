import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { withRouter, withStore } from '../../utils/mock-component';
import { makeFakeOffer } from '../../utils/mocks';
import PlaceCard from './place-card';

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

  it('should limit rating width to 100%', () => {
    const { component } = withStore(<PlaceCard offer={makeFakeOffer({ rating: 7 })} />);

    const { container } = render(withRouter(component));

    expect(container.querySelector('.place-card__stars span')).toHaveStyle({ width: '100%' });
  });
});
