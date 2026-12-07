import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { CITIES } from '../../const';
import { changeCity } from '../../store/app-process/app-process';
import { OffersData } from '../../types/state';
import { createMockStore, makeFakeOffer, makeFakeState } from '../../utils/mocks';
import MainPage from './main-page';

vi.mock('../../components/map/map', () => ({
  default: ({ selectedPoint }: { selectedPoint: string | null }) => (
    <div data-testid="map" data-selected={selectedPoint ?? ''} />
  ),
}));

const renderMain = (data: Partial<OffersData> = {}) => {
  const { store, dispatchedActions } = createMockStore(makeFakeState({ data }));

  const { container } = render(
    <Provider store={store}>
      <MemoryRouter>
        <MainPage />
      </MemoryRouter>
    </Provider>
  );

  return { container, dispatchedActions };
};

const getPrices = (container: HTMLElement): (string | null)[] =>
  Array.from(container.querySelectorAll('.place-card__price-value')).map(
    (element) => element.textContent
  );

const sortableOffers = [
  makeFakeOffer({ id: '1', price: 200, rating: 3 }),
  makeFakeOffer({ id: '2', price: 300, rating: 5 }),
  makeFakeOffer({ id: '3', price: 100, rating: 4 }),
];

describe('Page: MainPage', () => {
  it('should render the number of places and the city name', () => {
    renderMain({ offers: [makeFakeOffer({ id: '1' }), makeFakeOffer({ id: '2' })] });

    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByTestId('map')).toBeInTheDocument();
  });

  it('should use singular form when there is only one place', () => {
    renderMain({ offers: [makeFakeOffer({ id: '1' })] });

    expect(screen.getByText('1 place to stay in Paris')).toBeInTheDocument();
  });

  it('should render only offers of the current city', () => {
    renderMain({
      offers: [
        makeFakeOffer({ id: '1' }),
        makeFakeOffer({ id: '2', city: CITIES[1] }),
      ],
    });

    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('should not add trailing spaces to the main class when offers exist', () => {
    renderMain({ offers: [makeFakeOffer({ id: '1' })] });

    expect(screen.getByRole('main').className).toBe('page__main page__main--index');
  });

  it('should render empty state when there are no offers in the current city', () => {
    const { container } = renderMain({ offers: [] });

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.queryByTestId('map')).not.toBeInTheDocument();
    expect(container.querySelector('.page__main--index-empty')).not.toBeNull();
  });

  it('should render server unavailable message when offers loading failed', () => {
    const { container } = renderMain({ isOffersLoadingFailed: true });

    expect(screen.getByText('Server is unavailable')).toBeInTheDocument();
    expect(screen.getByText('Please try again later')).toBeInTheDocument();
    expect(screen.queryByText('No places to stay available')).not.toBeInTheDocument();
    expect(screen.queryByTestId('map')).not.toBeInTheDocument();
    expect(container.querySelector('.page__main--index-empty')).not.toBeNull();
  });

  it('should keep the cities list visible when offers loading failed', () => {
    renderMain({ isOffersLoadingFailed: true });

    expect(screen.getByText('Cologne')).toBeInTheDocument();
  });

  it('should not render server unavailable message when loading did not fail', () => {
    renderMain({ offers: [makeFakeOffer({ id: '1' })] });

    expect(screen.queryByText('Server is unavailable')).not.toBeInTheDocument();
  });

  it('should render spinner while offers are loading', () => {
    renderMain({ isOffersDataLoading: true });

    expect(screen.getByText('Loading offers...')).toBeInTheDocument();
    expect(screen.queryByTestId('map')).not.toBeInTheDocument();
  });

  it('should render spinner instead of the error while offers are loading again', () => {
    renderMain({ isOffersDataLoading: true, isOffersLoadingFailed: true });

    expect(screen.getByText('Loading offers...')).toBeInTheDocument();
    expect(screen.queryByText('Server is unavailable')).not.toBeInTheDocument();
  });

  it('should dispatch changeCity with the selected city when a city tab is clicked', () => {
    const { dispatchedActions } = renderMain({ offers: [makeFakeOffer()] });

    fireEvent.click(screen.getByText('Cologne'));

    const action = dispatchedActions.find(
      ({ type }) => type === changeCity.type
    ) as ReturnType<typeof changeCity>;
    expect(action.payload).toEqual(CITIES[1]);
  });

  it('should pass hovered offer id to the map and reset it when the pointer leaves', () => {
    renderMain({ offers: [makeFakeOffer({ id: '1' }), makeFakeOffer({ id: '2' })] });
    const [firstCard] = screen.getAllByRole('article');

    fireEvent.mouseEnter(firstCard);
    expect(screen.getByTestId('map')).toHaveAttribute('data-selected', '1');

    fireEvent.mouseLeave(firstCard);
    expect(screen.getByTestId('map')).toHaveAttribute('data-selected', '');
  });

  it('should keep the original order by default', () => {
    const { container } = renderMain({ offers: sortableOffers });

    expect(getPrices(container)).toEqual(['€200', '€300', '€100']);
  });

  it('should sort offers by price from low to high', () => {
    const { container } = renderMain({ offers: sortableOffers });

    fireEvent.click(screen.getByText('Price: low to high'));

    expect(getPrices(container)).toEqual(['€100', '€200', '€300']);
  });

  it('should sort offers by price from high to low', () => {
    const { container } = renderMain({ offers: sortableOffers });

    fireEvent.click(screen.getByText('Price: high to low'));

    expect(getPrices(container)).toEqual(['€300', '€200', '€100']);
  });

  it('should sort offers by rating from top rated first', () => {
    const { container } = renderMain({ offers: sortableOffers });

    fireEvent.click(screen.getByText('Top rated first'));

    expect(getPrices(container)).toEqual(['€300', '€100', '€200']);
  });

  it('should restore the original order when Popular is selected again', () => {
    const { container } = renderMain({ offers: sortableOffers });

    fireEvent.click(screen.getByText('Price: low to high'));
    fireEvent.click(screen.getByText('Popular'));

    expect(getPrices(container)).toEqual(['€200', '€300', '€100']);
  });

  it('should show the selected sort option in the sort type', () => {
    const { container } = renderMain({ offers: sortableOffers });

    fireEvent.click(screen.getByText('Top rated first'));

    expect(container.querySelector('.places__sorting-type')).toHaveTextContent('Top rated first');
  });
});
