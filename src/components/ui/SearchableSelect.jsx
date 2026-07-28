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
        <label className="text-sm font-medium text-[#111827] dark:text-white">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}

      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`flex w-full items-center justify-between rounded-xl border bg-white px-4 py-3 text-left text-sm transition-colors dark:bg-white/5 ${
          disabled
            ? 'cursor-not-allowed opacity-50'
            : 'cursor-pointer'
        } ${
          error
            ? 'border-red-400'
            : 'border-[#e5e7eb] focus:ring-2 focus:ring-[#2563eb] dark:border-white/10'
        }`}
      >
        <span className={value ? 'text-[#111827] dark:text-white' : 'text-[#9ca3af] dark:text-white/40'}>
          {value || placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[#374151] transition-transform dark:text-white/50 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {error && <p className="text-xs font-medium text-red-500">{error}</p>}

      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-lg dark:border-white/10 dark:bg-[#111827]">
          <div className="flex items-center gap-2 border-b border-[#e5e7eb] px-3 py-2 dark:border-white/10">
            <Search size={15} className="shrink-0 text-[#9ca3af]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type to search..."
              className="w-full bg-transparent text-sm text-[#111827] placeholder:text-[#9ca3af] focus:outline-none dark:text-white"
            />
          </div>

          <div className="max-h-56 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <p className="px-4 py-3 text-sm text-[#9ca3af]">{emptyMessage}</p>
            ) : (
              filteredOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-[#111827] transition-colors hover:bg-[#f9fafb] dark:text-white dark:hover:bg-white/10"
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