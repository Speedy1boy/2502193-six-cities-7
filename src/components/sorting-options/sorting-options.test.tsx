import { render, screen } from '@testing-library/react';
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
});
