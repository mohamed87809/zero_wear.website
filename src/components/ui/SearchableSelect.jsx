// src/components/ui/SearchableSelect.jsx
//
// A generic searchable dropdown primitive. Not specific to Wilaya/Commune
// so it's reusable anywhere else a searchable select is needed later.

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

function SearchableSelect({
  label,
  required = false,
  placeholder = 'Search...',
  emptyMessage = 'No results found',
  searchPlaceholder = 'Type to search...',
  options, // array of strings
  value,
  onChange,
  error,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const selectId = `searchable-${label?.toLowerCase().replace(/\s+/g, '-') || 'select'}`;
  const optionsId = `${selectId}-options`;

  const filteredOptions = useMemo(() => {
    if (!query.trim()) return options;
    const term = query.trim().toLowerCase();
    return options.filter((option) => option.toLowerCase().includes(term));
  }, [options, query]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    onChange(option);
    setIsOpen(false);
    setQuery('');
  };

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((prev) => {
      const next = !prev;
      if (next) setTimeout(() => inputRef.current?.focus(), 0);
      return next;
    });
  };

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-[#111827] dark:text-white">
          {label}
          {required && <span className="mr-0.5 text-red-500">*</span>}
        </label>
      )}

      <button
        id={selectId}
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        aria-invalid={!!error}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={optionsId}
        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-right text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#0b0b0f] ${
          disabled
            ? 'cursor-not-allowed border-[#d1d5db] bg-[#f3f4f6] opacity-80 dark:border-white/10 dark:bg-[#1f2937]'
            : 'cursor-pointer bg-white dark:bg-[#111827]'
        } ${
          error
            ? 'border-red-400 focus-visible:ring-red-400'
            : 'border-[#d1d5db] dark:border-white/20'
        }`}
      >
        <span dir={value ? 'ltr' : undefined} className={disabled ? 'text-[#6b7280] dark:text-white/50' : value ? 'text-left text-[#111827] dark:text-white' : 'text-[#6b7280] dark:text-white/50'}>
          {value || placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[#374151] transition-transform dark:text-white/70 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {error && <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-300">{error}</p>}

      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-20 max-h-72 overflow-hidden rounded-xl border border-[#d1d5db] bg-white shadow-lg dark:border-white/20 dark:bg-[#111827]">
          <div className="flex items-center gap-2 border-b border-[#e5e7eb] px-3 py-2 dark:border-white/10">
            <Search size={15} className="shrink-0 text-[#9ca3af]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-right text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] dark:text-white dark:placeholder:text-white/40"
            />
          </div>

          <div id={optionsId} role="listbox" className="max-h-56 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <p className="px-4 py-3 text-sm text-[#6b7280] dark:text-white/60">{emptyMessage}</p>
            ) : (
              filteredOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelect(option)}
                  role="option"
                  aria-selected={option === value}
                  dir="ltr"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-[#111827] transition-colors hover:bg-[#f3f4f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563eb] dark:text-white dark:hover:bg-white/10"
                >
                  {option}
                  {option === value && <Check size={14} className="text-[#2563eb]" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchableSelect;