import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeFakeReview } from '../../utils/mocks';
import ReviewsList from './reviews-list';

describe('Component: ReviewsList', () => {
  it('should render reviews amount and reviews', () => {
    const reviews = [
      makeFakeReview({ id: '1', comment: 'First comment' }),
      makeFakeReview({ id: '2', comment: 'Second comment' }),
    ];

    render(<ReviewsList reviews={reviews} />);

    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('should render zero amount and an empty list when there are no reviews', () => {
    const { container } = render(<ReviewsList reviews={[]} />);

    expect(container.querySelector('.reviews__amount')).toHaveTextContent('0');
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('should render no more than 10 reviews', () => {
    const reviews = Array.from({ length: 12 }, (_, index) =>
      makeFakeReview({ id: String(index), comment: `Comment ${index}` })
    );

    render(<ReviewsList reviews={reviews} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('should keep the 10 newest reviews and drop the oldest ones', () => {
    const reviews = Array.from({ length: 12 }, (_, index) =>
      makeFakeReview({
        id: String(index),
        comment: `Comment ${index}`,
        date: `2019-05-${String(index + 1).padStart(2, '0')}T12:00:00.000Z`,
      })
    );

    render(<ReviewsList reviews={reviews} />);

    expect(screen.getByText('Comment 11')).toBeInTheDocument();
    expect(screen.getByText('Comment 2')).toBeInTheDocument();
    expect(screen.queryByText('Comment 1')).not.toBeInTheDocument();
    expect(screen.queryByText('Comment 0')).not.toBeInTheDocument();
  });

  it('should render newest reviews first', () => {
    const reviews = [
      makeFakeReview({ id: '1', date: '2019-01-01T10:00:00.000Z', comment: 'Old comment' }),
      makeFakeReview({ id: '2', date: '2021-01-01T10:00:00.000Z', comment: 'New comment' }),
    ];

    render(<ReviewsList reviews={reviews} />);

    const items = screen.getAllByRole('listitem');

    expect(items[0]).toHaveTextContent('New comment');
    expect(items[1]).toHaveTextContent('Old comment');
  });

  it('should not mutate the passed reviews array when sorting', () => {
    const reviews = [
      makeFakeReview({ id: '1', date: '2019-01-01T10:00:00.000Z' }),
      makeFakeReview({ id: '2', date: '2021-01-01T10:00:00.000Z' }),
    ];

    render(<ReviewsList reviews={reviews} />);

    expect(reviews.map(({ id }) => id)).toEqual(['1', '2']);
  });

  it('should render review dates in the "Month Year" format', () => {
    const reviews = [makeFakeReview({ id: '1', date: '2019-04-15T12:00:00.000Z' })];

    render(<ReviewsList reviews={reviews} />);

    expect(screen.getByText('April 2019')).toBeInTheDocument();
  });
});
