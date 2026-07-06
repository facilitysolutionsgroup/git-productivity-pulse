import type { StylesConfig } from 'react-select';

// Tailwind v4 vars hold complete color values — use them directly
export function darkSelectStyles<Option, IsMulti extends boolean>(): StylesConfig<Option, IsMulti> {
  return {
    control: (base, state) => ({
      ...base,
      backgroundColor: 'var(--color-ink)',
      borderColor: state.isFocused ? 'var(--color-accent)' : 'var(--color-line)',
      borderRadius: 8,
      minHeight: 38,
      boxShadow: 'none',
      ':hover': { borderColor: 'var(--color-accent)' },
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: 'var(--color-panel-2)',
      border: '1px solid var(--color-line)',
      borderRadius: 8,
      overflow: 'hidden',
      zIndex: 30,
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isFocused ? 'rgba(255,255,255,0.06)' : 'transparent',
      color: 'rgba(255,255,255,0.85)',
      cursor: 'pointer',
      ':active': { backgroundColor: 'rgba(255,255,255,0.1)' },
    }),
    singleValue: (base) => ({ ...base, color: '#fff' }),
    multiValue: (base) => ({ ...base, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 6 }),
    multiValueLabel: (base) => ({ ...base, color: '#fff' }),
    multiValueRemove: (base) => ({
      ...base,
      color: 'rgba(255,255,255,0.5)',
      ':hover': { backgroundColor: 'var(--color-neg)', color: '#fff' },
    }),
    input: (base) => ({ ...base, color: '#fff' }),
    placeholder: (base) => ({ ...base, color: 'rgba(255,255,255,0.25)' }),
    indicatorSeparator: () => ({ display: 'none' }),
    dropdownIndicator: (base) => ({ ...base, color: 'rgba(255,255,255,0.4)', ':hover': { color: '#fff' } }),
    clearIndicator: (base) => ({ ...base, color: 'rgba(255,255,255,0.4)', ':hover': { color: 'var(--color-neg)' } }),
    noOptionsMessage: (base) => ({ ...base, color: 'rgba(255,255,255,0.4)' }),
  };
}
