import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MainEmpty from './main-empty';

describe('Component: MainEmpty', () => {
  it('should render empty status and city name', () => {
    render(<MainEmpty cityName="Paris" />);

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/in Paris/i)).toBeInTheDocument();
  });
});
