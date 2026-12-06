import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { APIRoute } from '../../const';
import { createAPI } from '../../services/api';
import { postCommentAction } from '../../store/api-actions';
import { createMockStore, makeFakeReview, makeFakeState } from '../../utils/mocks';
import ReviewForm from './review-form';

const VALID_COMMENT = 'a'.repeat(50);

const renderForm = (status = 200) => {
  const api = createAPI();
  const mockAPI = new MockAdapter(api);
  mockAPI.onPost(`${APIRoute.Comments}/1`).reply(status, status === 200 ? makeFakeReview() : {});
  const { store, dispatchedActions } = createMockStore(makeFakeState(), api);

  render(
    <Provider store={store}>
      <ReviewForm offerId="1" />
    </Provider>
  );

  return { dispatchedActions };
};

const fillForm = (comment = VALID_COMMENT, ratingIndex = 0) => {
  fireEvent.click(screen.getAllByRole('radio')[ratingIndex]);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: comment } });
};

describe('Component: ReviewForm', () => {
  it('should render rating inputs, textarea and disabled submit button', () => {
    renderForm();

    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Tell how was your stay/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should show the entered text and the selected rating', () => {
    renderForm();

    fillForm('Some text', 1);

    expect(screen.getByRole('textbox')).toHaveValue('Some text');
    expect(screen.getAllByRole('radio')[1]).toBeChecked();
    expect(screen.getAllByRole('radio')[0]).not.toBeChecked();
  });

  it('should enable submit button when rating is set and text length is valid', () => {
    renderForm();

    fillForm();

    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
  });

  it('should keep submit button disabled when the text is shorter than 50 characters', () => {
    renderForm();

    fillForm('a'.repeat(49));

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should keep submit button disabled when the text is longer than 300 characters', () => {
    renderForm();

    fillForm('a'.repeat(301));

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should keep submit button disabled when the rating is not selected', () => {
    renderForm();

    fireEvent.change(screen.getByRole('textbox'), { target: { value: VALID_COMMENT } });

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should dispatch postCommentAction with offer id, comment and rating on submit', () => {
    const { dispatchedActions } = renderForm();

    fillForm(VALID_COMMENT, 2);
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    const pendingAction = dispatchedActions.find(
      ({ type }) => type === postCommentAction.pending.type
    ) as ReturnType<typeof postCommentAction.pending>;
    expect(pendingAction.meta.arg).toEqual({ offerId: '1', comment: VALID_COMMENT, rating: 3 });
  });

  it('should disable the form while the review is being sent', async () => {
    renderForm();

    fillForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    await waitFor(() => expect(screen.getByRole('textbox')).toBeEnabled());
  });

  it('should clear the form after the review is posted successfully', async () => {
    renderForm();

    fillForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue(''));
    screen.getAllByRole('radio').forEach((radio) => {
      expect(radio).not.toBeChecked();
    });
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should show an error and keep entered data when posting fails', async () => {
    renderForm(400);

    fillForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByText('Failed to post review. Please try again.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled());
    expect(screen.getByRole('textbox')).toHaveValue(VALID_COMMENT);
    expect(screen.getAllByRole('radio')[0]).toBeChecked();
  });
});
