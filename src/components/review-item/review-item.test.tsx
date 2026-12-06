import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeFakeReview } from '../../utils/mocks';
import ReviewItem from './review-item';

describe('Component: ReviewItem', () => {
  it('should render user name and comment', () => {
    const review = makeFakeReview({
      user: { name: 'Kate', avatarUrl: 'img/avatar-kate.jpg', isPro: false },
      comment: 'Great place to stay',
    });

    render(<ReviewItem review={review} />);

    expect(screen.getByText('Kate')).toBeInTheDocument();
    expect(screen.getByText('Great place to stay')).toBeInTheDocument();
  });
});
