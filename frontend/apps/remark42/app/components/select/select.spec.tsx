import '@testing-library/jest-dom';
import { fireEvent, screen, waitFor } from '@testing-library/preact';

import { render } from 'tests/utils';
import { Select } from './select';

const items = [
  { label: 'None', value: 'none' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Newest', value: 'newest' },
  { label: 'Best', value: 'best' },
  { label: 'Worst', value: 'worst' },
];

describe('<Select/>', () => {
  it('should has static class names', () => {
    render(<Select items={items} selected={items[0]} />);
    expect(screen.getByRole('button')).toHaveClass('select-trigger');
    expect(screen.getByTestId('select-root')).toHaveClass('select');
    expect(screen.getByTestId('select-arrow')).toHaveClass('select-arrow');
  });

  it('should render the selected item on the trigger', () => {
    const selectedIndex = 1;
    const selectedItem = items[selectedIndex];

    render(<Select items={items} selected={selectedItem} />);
    expect(screen.getByRole('button')).toHaveTextContent('Oldest');
  });

  it('should be closed until the trigger is clicked', () => {
    render(<Select items={items} selected={items[0]} />);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(items.length);
  });

  it('should mark the trigger as expanded while open', async () => {
    render(<Select items={items} selected={items[0]} />);
    const trigger = screen.getByRole('button');

    fireEvent.click(trigger);
    await waitFor(() => {
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByTestId('select-root')).toHaveClass('select_open');
    });
  });

  it('should call onChange with the picked value and close', async () => {
    const onChange = jest.fn();
    render(<Select items={items} selected={items[0]} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Newest'));

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('newest');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  it('should close on Escape without changing the value', async () => {
    const onChange = jest.fn();
    render(<Select items={items} selected={items[0]} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button'));
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(onChange).not.toHaveBeenCalled();
  });
});
