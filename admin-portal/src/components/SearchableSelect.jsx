import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, X, Check, Loader2 } from 'lucide-react';

export default function SearchableSelect({
  label,
  value,
  onChange,
  options = [],
  onSearch,
  isLoading = false,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  required = false,
  className = '',
  disabled = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dropUp, setDropUp] = useState(false);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Detect whether to drop down or drop up based on viewport space
  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      // If less than 270px below and space above is larger, flip upwards
      if (spaceBelow < 270 && spaceAbove > 200) {
        setDropUp(true);
      } else {
        setDropUp(false);
      }
    }
  }, [isOpen]);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
    if (!isOpen) {
      setSearchTerm('');
    }
  }, [isOpen]);

  // Call onSearch (Backend API) when user types
  useEffect(() => {
    if (!isOpen || !onSearch) return;
    const timer = setTimeout(() => {
      onSearch(searchTerm);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm, onSearch, isOpen]);

  // Cache last valid selected option so trigger button text stays visible during search
  const [cachedSelectedOption, setCachedSelectedOption] = useState(null);

  useEffect(() => {
    const found = options.find(opt => String(opt.value) === String(value));
    if (found) {
      setCachedSelectedOption(found);
    }
  }, [options, value]);

  // Find currently selected option
  const selectedOption = useMemo(() => {
    return options.find(opt => String(opt.value) === String(value)) || cachedSelectedOption;
  }, [options, value, cachedSelectedOption]);

  // Filter options based on search term (if onSearch not provided or to filter loaded options)
  const filteredOptions = useMemo(() => {
    if (onSearch) {
      // When onSearch is provided, options are already dynamically supplied from backend
      return options;
    }
    if (!searchTerm.trim()) return options;
    const term = searchTerm.toLowerCase();
    return options.filter(opt => 
      opt.label?.toLowerCase().includes(term) ||
      opt.subtext?.toLowerCase().includes(term) ||
      opt.badge?.toLowerCase().includes(term)
    );
  }, [options, searchTerm, onSearch]);

  const handleSelect = (optValue) => {
    onChange(optValue);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className={`space-y-1 relative ${className}`} ref={containerRef}>
      {label && (
        <label className="text-xs font-bold text-slate-700 block">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Trigger Button (looks like a select element) */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-left flex items-center justify-between gap-2 transition-all cursor-pointer bg-white ${
          isOpen
            ? 'border-saffron-500 ring-2 ring-saffron-500/20 shadow-xs'
            : 'border-slate-300 hover:border-slate-400'
        } ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50' : ''}`}
      >
        <span className={`truncate ${selectedOption ? 'text-slate-900 font-semibold' : 'text-slate-400'}`}>
          {selectedOption ? (
            <span className="flex items-center gap-1.5 truncate">
              <span>{selectedOption.label}</span>
              {selectedOption.subtext && (
                <span className="text-[10px] text-slate-400 font-mono font-normal">
                  ({selectedOption.subtext})
                </span>
              )}
            </span>
          ) : (
            placeholder
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-saffron-600' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu with Search Input */}
      {isOpen && (
        <div className={`absolute left-0 right-0 ${
          dropUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
        } bg-white border border-amber-300 rounded-2xl shadow-2xl z-[100] overflow-hidden flex flex-col max-h-60 min-w-full`}>
          
          {/* Integrated Search Input at Top of Dropdown */}
          <div className="p-2 border-b border-amber-100 bg-amber-50/60 shrink-0">
            <div className="relative">
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 text-saffron-600 animate-spin absolute left-2.5 top-1/2 -translate-y-1/2" />
              ) : (
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              )}
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-saffron-500 font-medium"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsOpen(false);
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Options List */}
          <div className="overflow-y-auto flex-1 divide-y divide-slate-100 custom-modal-scroll">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-400 font-medium">
                {isLoading ? 'Searching database...' : 'No matching options found'}
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-saffron-50 text-saffron-950 font-bold border-l-4 border-saffron-600'
                        : 'text-slate-700 hover:bg-amber-50/60'
                    }`}
                  >
                    <div className="truncate min-w-0 pr-2">
                      <span className="block truncate font-medium">{opt.label}</span>
                      {opt.subtext && (
                        <span className="text-[10px] text-slate-400 font-mono block truncate">
                          {opt.subtext}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {opt.badge && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-mono text-[10px] font-bold">
                          {opt.badge}
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-saffron-600 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

