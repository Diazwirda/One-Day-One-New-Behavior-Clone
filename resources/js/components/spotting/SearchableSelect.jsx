import React, { useEffect, useMemo, useRef, useState } from 'react';

function SearchableSelect({
    value,
    options,
    placeholder = 'Pilih data...',
    searchPlaceholder = 'Cari data...',
    emptyText = 'Data tidak ditemukan.',
    onChange,
    disabled = false,
}) {
    const rootRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');

    const selectedOption = useMemo(
        () => options.find((option) => String(option.value) === String(value)),
        [options, value]
    );

    const filteredOptions = useMemo(() => {
        const keyword = query.trim().toLowerCase();
        if (!keyword) return options;
        return options.filter((option) => String(option.label).toLowerCase().includes(keyword));
    }, [options, query]);

    useEffect(() => {
        if (!open) return undefined;

        const handlePointerDown = (event) => {
            if (rootRef.current && !rootRef.current.contains(event.target)) {
                setOpen(false);
            }
        };
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [open]);

    useEffect(() => {
        if (!open) {
            setQuery('');
        }
    }, [open]);

    const selectOption = (nextValue) => {
        onChange(String(nextValue));
        setOpen(false);
        setQuery('');
    };

    return (
        <div className={`search-select ${open ? 'open' : ''} ${disabled ? 'disabled' : ''}`} ref={rootRef}>
            <button
                type="button"
                className={`search-select-trigger ${value ? '' : 'is-placeholder'}`}
                title={selectedOption?.label || placeholder}
                onClick={() => {
                    if (disabled) return;
                    setOpen((prev) => !prev);
                }}
                disabled={disabled}
            >
                <span className="search-select-value">{selectedOption?.label || placeholder}</span>
                <span className={`search-select-caret ${open ? 'open' : ''}`} aria-hidden="true">▾</span>
            </button>

            {open && (
                <div className="search-select-menu">
                    <input
                        type="text"
                        className="search-select-search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={searchPlaceholder}
                        autoFocus
                    />

                    <div className="search-select-options">
                        <button
                            type="button"
                            className={`search-select-option ${!value ? 'active' : ''}`}
                            onClick={() => selectOption('')}
                        >
                            {placeholder}
                        </button>

                        {filteredOptions.length === 0 ? (
                            <p className="search-select-empty">{emptyText}</p>
                        ) : (
                            filteredOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={`search-select-option ${String(option.value) === String(value) ? 'active' : ''}`}
                                    onClick={() => selectOption(option.value)}
                                >
                                    {option.label}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    SPOTTING MODAL — 2-Step Flow
———————————————————————————————————————————————————————————— */

export default SearchableSelect;
