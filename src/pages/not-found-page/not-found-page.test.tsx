import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppRoute } from '../../const';
import { withRouter } from '../../utils/mock-component';
import NotFoundPage from './not-found-page';

describe('Page: NotFoundPage', () => {
  it('should render the 404 message', () => {
    render(withRouter(<NotFoundPage />));

    expect(screen.getByText('404. Page not found')).toBeInTheDocument();
  });

  it('should render a link to the main page', () => {
    render(withRouter(<NotFoundPage />));

    expect(
      screen.getByRole('link', { name: 'Вернуться на главную страницу' })
    ).toHaveAttribute('href', AppRoute.Main);
  });

  it('should render the logo linked to the main page', () => {
    render(withRouter(<NotFoundPage />));

    expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveAttribute('href', AppRoute.Main);
  });
});
