import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import './SideNavV2.css';

const filterTabs = [
  { id: 'categories', label: 'Category', icon: 'grid' },
  { id: 'colors', label: 'Color', icon: 'swatch' },
  { id: 'sizes', label: 'Waist', icon: 'size' },
  { id: 'sort', label: 'Sort', icon: 'sort' },
];

/**
 * SideNav Component (Dynamic Island Filter Capsule)
 * Modern dynamic island capsule that expands/collapses filters with maroon theme.
 */
const SideNav = ({ resultCount = 0 }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(null); // 'categories', 'colors', 'sizes', 'sort', or null

  const activeCategory = searchParams.get('category') || '';
  const activeColor = searchParams.get('color') || '';
  const activeSize = searchParams.get('size') || '';

  const activeSort = searchParams.get('sort') || 'name';
  const activeOrder = searchParams.get('order') || 'asc';
  const sortValue = `${activeSort}-${activeOrder}`;

  const hasActiveFilters = Boolean(activeCategory || activeColor || activeSize || searchParams.get('search'));

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setActiveTab(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  const updateParams = (changes, preserveSearch = true) => {
    const next = preserveSearch ? Object.fromEntries(searchParams) : {};
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next[key] = value;
      else delete next[key];
    });
    setSearchParams(next, { replace: true });
  };

  const clearAll = () => {
    setSearchParams({}, { replace: true });
    setActiveTab(null);
  };

  const setSort = (value) => {
    const [sort, order] = value.split('-');
    updateParams({ sort, order });
    setActiveTab(null);
  };

  const tabIsActive = (tab) => activeTab === tab;

  const renderIcon = (icon) => {
    if (icon === 'grid') return <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>;
    if (icon === 'swatch') return <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 010 16Z"/></svg>;
    if (icon === 'size') return <svg viewBox="0 0 24 24"><path d="M4 7h16M4 17h16M7 7v4M12 7v2M17 7v4M7 17v-4M12 17v-2M17 17v-4"/></svg>;
    return <svg viewBox="0 0 24 24"><path d="M7 6h10M7 12h7M7 18h4"/><path d="M18 15l3 3-3 3"/></svg>;
  };

  return (
    <aside className={`collection-island ${activeTab ? 'collection-island--open' : ''}`} aria-label="Collection filters">
      <div className="collection-island__cap">
        <button
          type="button"
          className="collection-island__brand"
          onClick={clearAll}
          aria-label="Reset all collection filters"
          title="Reset all filters"
        >
          <span>HOD</span>
        </button>

        <nav className="collection-island__tabs" aria-label="Filter collection">
          {filterTabs.map((tab) => {
            const active = tabIsActive(tab.id);
            const selected =
              (tab.id === 'categories' && activeCategory) ||
              (tab.id === 'colors' && activeColor) ||
              (tab.id === 'sizes' && activeSize) ||
              (tab.id === 'sort' && (activeSort !== 'name' || activeOrder !== 'asc'));

            return (
              <button
                type="button"
                key={tab.id}
                className={`collection-island__tab ${active ? 'is-active' : ''} ${selected ? 'is-selected' : ''}`}
                onClick={() => setActiveTab(active ? null : tab.id)}
                aria-expanded={active}
              >
                <span className="collection-island__icon">{renderIcon(tab.icon)}</span>
                <span className="collection-island__tab-label">{tab.label}</span>
                {selected && <span className="collection-island__selected-dot" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>

        {hasActiveFilters ? (
          <button type="button" className="collection-island__reset" onClick={clearAll} aria-label="Clear all collection filters">
            <svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        ) : (
          <div className="collection-island__count" aria-live="polite">
            <span>{String(resultCount).padStart(2, '0')}</span>
            <small>PIECES</small>
          </div>
        )}
      </div>

      {activeTab && (
        <div className="collection-island__panel" role="dialog" aria-label={`${filterTabs.find((tab) => tab.id === activeTab)?.label} filter`}>
          <header className="collection-island__panel-head">
            <div>
              <p>FILTER</p>
              <h2>{filterTabs.find((tab) => tab.id === activeTab)?.label}</h2>
            </div>
            <button type="button" onClick={() => setActiveTab(null)} aria-label="Close filter panel">×</button>
          </header>

          {activeTab === 'categories' && (
            <div className="collection-island__options">
              {[['', 'All pieces'], ['pants', 'Pants'], ['jackets', 'Jackets'], ['accessories', 'Accessories']].map(([value, label]) => (
                <button type="button" key={value || 'all'} className={!activeCategory && value === '' || activeCategory === value ? 'is-active' : ''} onClick={() => { updateParams({ category: value }); setActiveTab(null); }}>
                  <span>{label}</span><small>{value === '' ? '12+' : value === 'pants' ? '12' : '—'}</small>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'colors' && (
            <div className="collection-island__swatches">
              {[
                ['', 'All'], ['Indigo', 'Indigo'], ['Black', 'Black'], ['Dark Blue', 'Dark wash'], ['Light Wash', 'Light wash'], ['Medium Wash', 'Medium wash'],
              ].map(([value, label]) => (
                <button type="button" key={value || 'all'} className={activeColor === value ? 'is-active' : ''} onClick={() => { updateParams({ color: value }); setActiveTab(null); }}>
                  <span className={`collection-island__swatch collection-island__swatch--${value.toLowerCase().replaceAll(' ', '-') || 'all'}`} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'sizes' && (
            <div className="collection-island__sizes">
              <button type="button" className={!activeSize ? 'is-active' : ''} onClick={() => { updateParams({ size: '' }); setActiveTab(null); }}>All</button>
              {[28, 30, 32, 34, 36, 38, 40].map((size) => (
                <button type="button" key={size} className={activeSize === String(size) ? 'is-active' : ''} onClick={() => { updateParams({ size: String(size) }); setActiveTab(null); }}>{size}</button>
              ))}
            </div>
          )}

          {activeTab === 'sort' && (
            <div className="collection-island__options">
              {[
                ['name-asc', 'Name: A—Z'], ['name-desc', 'Name: Z—A'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'],
              ].map(([value, label]) => (
                <button type="button" key={value} className={sortValue === value ? 'is-active' : ''} onClick={() => setSort(value)}>
                  <span>{label}</span><small>{sortValue === value ? 'Selected' : ''}</small>
                </button>
              ))}
            </div>
          )}

          {hasActiveFilters && (
            <button type="button" className="collection-island__panel-clear" onClick={clearAll}>Clear every filter</button>
          )}
        </div>
      )}
    </aside>
  );
};

export default SideNav;