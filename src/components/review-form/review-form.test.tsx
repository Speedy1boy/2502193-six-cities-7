import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { withStore } from '../../utils/mock-component';
import ReviewForm from './review-form';

describe('Component: ReviewForm', () => {
  it('should render rating inputs, textarea and disabled submit button', () => {
    const { component } = withStore(<ReviewForm offerId="1" />);

    render(component);

    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Tell how was your stay/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });
});
