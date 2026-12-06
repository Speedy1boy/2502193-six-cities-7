import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Spinner from './spinner';

describe('Component: Spinner', () => {
  it('should render loading text', () => {
    render(<Spinner />);

    expect(screen.getByText('Loading offers...')).toBeInTheDocument();
  });
});
