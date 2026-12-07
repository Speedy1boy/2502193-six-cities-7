import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ServerError from './server-error';

describe('Component: ServerError', () => {
  it('should render the unavailable message and the hint', () => {
    render(<ServerError />);

    expect(screen.getByText('Server is unavailable')).toBeInTheDocument();
    expect(screen.getByText('Please try again later')).toBeInTheDocument();
  });

  it('should use the empty state layout with the right section placeholder', () => {
    const { container } = render(<ServerError />);

    expect(container.querySelector('.cities__places-container--empty')).not.toBeNull();
    expect(container.querySelector('.cities__right-section')).not.toBeNull();
  });
});
