import '@testing-library/jest-dom';
import { screen, fireEvent, waitFor } from '@testing-library/preact';

import { render } from 'tests/utils';
import * as commentsActions from 'store/comments/actions';
import type { StoreState } from 'store';

import { SortPicker } from './sort-picker';

const defaultState = { comments: {} as StoreState['comments'], hiddenUsers: {} };

describe('<SortPicker />', () => {
  it('should render sort picker with options', () => {
    const { container, queryByText } = render(<SortPicker />, defaultState);

    fireEvent.click(screen.getByRole('button'));

    expect(container.querySelectorAll('[role="option"]')).toHaveLength(8);
    expect(queryByText('Sort by')).toBeInTheDocument();
  });

  it('should has static class names', () => {
    const { container } = render(<SortPicker />, defaultState);

    expect(container.querySelector('.sort-picker')).toBeInTheDocument();
  });

  it('should render the selected item on the trigger', () => {
    render(<SortPicker />, { comments: { sort: '-active' } as StoreState['comments'] });
    expect(screen.getByRole('button')).toHaveTextContent('Recently updated');
  });

  it('should dispatch the picked sort value', async () => {
    const nextOption = '-controversy';
    const updateSorting = jest.spyOn(commentsActions, 'updateSorting');
    render(<SortPicker />, defaultState);

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Most controversial'));

    // The mock store records dispatched actions but doesn't run them through
    // real reducers, so this checks the dispatch itself rather than a
    // resulting re-render of the trigger's label.
    await waitFor(() => expect(updateSorting).toHaveBeenCalledWith(nextOption));
  });
});
