import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CITIES } from '../../const';
import CitiesList from './cities-list';

describe('Component: CitiesList', () => {
  it('should render all cities', () => {
    render(
      <CitiesList cities={CITIES} currentCity={CITIES[0]} onCityChange={vi.fn()} />
    );

    CITIES.forEach((city) => {
      expect(screen.getByRole('link', { name: city.name })).toBeInTheDocument();
    });
  });

  it('should highlight only current city', () => {
    render(
      <CitiesList cities={CITIES} currentCity={CITIES[3]} onCityChange={vi.fn()} />
    );

    expect(screen.getByRole('link', { name: 'Amsterdam' })).toHaveClass('tabs__item--active');
    expect(screen.getByRole('link', { name: 'Paris' })).not.toHaveClass('tabs__item--active');
  });

  it('should call onCityChange with the clicked city', () => {
    const onCityChange = vi.fn();
    render(
      <CitiesList cities={CITIES} currentCity={CITIES[0]} onCityChange={onCityChange} />
    );

    fireEvent.click(screen.getByRole('link', { name: 'Cologne' }));

    expect(onCityChange).toHaveBeenCalledTimes(1);
    expect(onCityChange).toHaveBeenCalledWith(CITIES[1]);
  });

  it('should prevent the default navigation when a city is clicked', () => {
    render(
      <CitiesList cities={CITIES} currentCity={CITIES[0]} onCityChange={vi.fn()} />
    );

    const isNotPrevented = fireEvent.click(screen.getByRole('link', { name: 'Hamburg' }));

    expect(isNotPrevented).toBe(false);
  });
});
