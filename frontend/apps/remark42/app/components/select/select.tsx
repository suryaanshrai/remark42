import clsx from 'clsx';
import { h, JSX } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { ArrowIcon } from 'components/icons/arrow';

import styles from './select.module.css';

type Item = {
  label: string | number;
  value: string | number | undefined;
};

type Props = {
  className?: string;
  size?: 'sm' | 'md';
  items: Item[];
  selected?: Item;
  title?: string;
  onChange?(value: Item['value']): void;
};

// A styled listbox rather than a native <select> — the native element opens
// the browser's own unstyleable popup (grey rows, OS chrome, no dark-mode
// awareness), which is the one place in the widget where that showed through.
export function Select({ items, selected, size = 'md', title, onChange, className }: Props) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedItem = selected ?? items[0];
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.value === selectedItem.value)
  );

  const iconSize = {
    sm: 10,
    md: 12,
  };

  function openList() {
    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function closeList(returnFocus = true) {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }

  function selectItem(item: Item) {
    onChange?.(item.value);
    closeList();
  }

  // Flip upward if the panel would overflow the document, and move focus
  // into it — before paint, so there's no visible open-then-flip. The iframe
  // is only ever as tall as its content, so a downward panel near the bottom
  // of a short (e.g. 0-comment) page would otherwise be clipped at the
  // iframe boundary rather than merely at the browser viewport.
  useLayoutEffect(() => {
    if (!open) return;
    const list = listRef.current;
    if (list) {
      const rect = list.getBoundingClientRect();
      setOpenUp(rect.bottom > document.documentElement.scrollHeight);
      list.focus();
    }
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return undefined;

    function handleOutside(evt: MouseEvent) {
      if (!rootRef.current?.contains(evt.target as Node)) closeList(false);
    }

    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleTriggerKeyDown(evt: JSX.TargetedKeyboardEvent<HTMLButtonElement>) {
    if (evt.key === 'ArrowDown' || evt.key === 'ArrowUp') {
      evt.preventDefault();
      openList();
    }
  }

  function handleListKeyDown(evt: JSX.TargetedKeyboardEvent<HTMLUListElement>) {
    switch (evt.key) {
      case 'ArrowDown':
        evt.preventDefault();
        setActiveIndex((i) => Math.min(items.length - 1, i + 1));
        break;
      case 'ArrowUp':
        evt.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
        break;
      case 'Home':
        evt.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        evt.preventDefault();
        setActiveIndex(items.length - 1);
        break;
      case 'Enter':
      case ' ':
        evt.preventDefault();
        selectItem(items[activeIndex]);
        break;
      case 'Escape':
        evt.preventDefault();
        closeList();
        break;
      case 'Tab':
        closeList(false);
        break;
    }
  }

  return (
    <span
      data-testid="select-root"
      ref={rootRef}
      className={clsx('select', styles.root, size && styles[size], className, {
        [styles.rootOpen]: open,
        select_open: open,
        [`select_${size}`]: size,
      })}
    >
      <button
        ref={triggerRef}
        type="button"
        data-testid="select-trigger"
        title={title}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={clsx('select-trigger', styles.trigger)}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleTriggerKeyDown}
      >
        {selectedItem.label}
        <ArrowIcon data-testid="select-arrow" size={iconSize[size]} className={clsx('select-arrow', styles.arrow)} />
      </button>
      {open && (
        <ul
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          data-testid="select-list"
          className={clsx('select-list', styles.list, openUp && styles.listUp)}
          onKeyDown={handleListKeyDown}
        >
          {items.map((item, index) => (
            <li
              key={item.value}
              role="option"
              aria-selected={item.value === selectedItem.value}
              className={clsx('select-option', styles.option, {
                [styles.optionActive]: index === activeIndex,
                [styles.optionSelected]: item.value === selectedItem.value,
              })}
              onMouseEnter={() => setActiveIndex(index)}
              // Real keyboard interaction lives on the listbox (`ul`) above —
              // it owns focus and Enter/Space there already picks
              // `items[activeIndex]`. This mirrors that on the option itself
              // so the two stay in lockstep if an option ever becomes
              // independently focusable, and so a click handler here isn't
              // mouse-only from a static a11y check's perspective.
              onKeyDown={(evt) => {
                if (evt.key === 'Enter' || evt.key === ' ') {
                  evt.preventDefault();
                  selectItem(item);
                }
              }}
              onClick={() => selectItem(item)}
            >
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
