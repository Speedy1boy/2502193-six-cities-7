import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SortOption } from '../../const';
import SortingOptions from './sorting-options';

describe('Component: SortingOptions', () => {
  it('should render all sort options', () => {
    render(<SortingOptions currentSort={SortOption.Popular} onSortChange={vi.fn()} />);

    const options = screen.getAllByRole('listitem');

    expect(options).toHaveLength(Object.values(SortOption).length);
    Object.values(SortOption).forEach((option, index) => {
      expect(options[index]).toHaveTextContent(option);
    });
  });

  it('should highlight current sort option and keep list closed', () => {
    render(<SortingOptions currentSort={SortOption.TopRatedFirst} onSortChange={vi.fn()} />);

    const options = screen.getAllByRole('listitem');

    expect(options[3]).toHaveClass('places__option--active');
    expect(options[0]).not.toHaveClass('places__option--active');
    expect(screen.getByRole('list')).not.toHaveClass('places__options--opened');
  });

  it('should open the list on click on the sort type and close it on the second click', () => {
    const { container } = render(
      <SortingOptions currentSort={SortOption.Popular} onSortChange={vi.fn()} />
    );
    const sortType = container.querySelector('.places__sorting-type') as HTMLElement;

    fireEvent.click(sortType);

    expect(screen.getByRole('list')).toHaveClass('places__options--opened');

    fireEvent.click(sortType);

    expect(screen.getByRole('list')).not.toHaveClass('places__options--opened');
  });

  it('should call onSortChange with the chosen option and close the list', () => {
    const onSortChange = vi.fn();
    const { container } = render(
      <SortingOptions currentSort={SortOption.Popular} onSortChange={onSortChange} />
    );

    fireEvent.click(container.querySelector('.places__sorting-type') as HTMLElement);
    fireEvent.click(screen.getByText(SortOption.PriceLowToHigh));

    expect(onSortChange).toHaveBeenCalledTimes(1);
    expect(onSortChange).toHaveBeenCalledWith(SortOption.PriceLowToHigh);
    expect(screen.getByRole('list')).not.toHaveClass('places__options--opened');
  });

  it('should show the current sort option as the sort type', () => {
    const { container } = render(
      <SortingOptions currentSort={SortOption.PriceHighToLow} onSortChange={vi.fn()} />
    );

    expect(container.querySelector('.places__sorting-type')).toHaveTextContent(
      SortOption.PriceHighToLow
    );
  });
});
