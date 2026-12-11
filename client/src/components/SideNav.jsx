import React from 'react';
import { useSearchParams } from 'react-router-dom';
import './SideNav.css';

/**
 * SideNav Component
 * Sidebar navigation for Collections page with filter sections
 */
const SideNav = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || '';
  const activeColor = searchParams.get('color') || '';
  const activeSize = searchParams.get('size') || '';

  const isActiveCategory = (cat) => activeCategory === cat;
  const isActiveSize = (size) => activeSize === String(size);

  const handleCategoryFilter = (category) => {
    const newParams = {};
    if (category) newParams.category = category;
    setSearchParams(newParams, { replace: true });
  };

  const handleColorFilter = (color) => {
    const newParams = {};
    if (activeCategory) newParams.category = activeCategory;
    if (color) newParams.color = color;
    else if (newParams.category) newParams.color = '';
    setSearchParams(newParams, { replace: true });
  };

  const handleSizeFilter = (size) => {
    const newParams = {};
    if (activeCategory) newParams.category = activeCategory;
    if (activeColor) newParams.color = activeColor;
    if (size) newParams.size = size;
    else if (newParams.category || newParams.color) newParams.size = '';
    setSearchParams(newParams, { replace: true });
  };

  return (
    <aside className="sidenav">
      <nav className="sidenav__nav">
        {/* Categories Section */}
        <div className="sidenav__section">
          <h3 className="sidenav__section-title">Categories</h3>
          <ul className="sidenav__list">
            <li>
              <button
                className={`sidenav__filter-btn ${isActiveCategory('pants') ? 'active' : ''}`}
                onClick={() => handleCategoryFilter('pants')}
              >
                Pants
              </button>
            </li>
            <li>
              <button
                className={`sidenav__filter-btn ${isActiveCategory('jackets') ? 'active' : ''}`}
                onClick={() => handleCategoryFilter('jackets')}
              >
                Jackets
              </button>
            </li>
            <li>
              <button
                className={`sidenav__filter-btn ${isActiveCategory('accessories') ? 'active' : ''}`}
                onClick={() => handleCategoryFilter('accessories')}
              >
                Accessories
              </button>
            </li>
          </ul>
        </div>

        {/* Colors Section */}
        <div className="sidenav__section">
          <h3 className="sidenav__section-title">Colors</h3>
          <ul className="sidenav__list">
            <li>
              <button
                className={`sidenav__filter-btn ${activeColor === 'Indigo' ? 'active' : ''}`}
                onClick={() => handleColorFilter('Indigo')}
              >
                Indigo
              </button>
            </li>
            <li>
              <button
                className={`sidenav__filter-btn ${activeColor === 'Black' ? 'active' : ''}`}
                onClick={() => handleColorFilter('Black')}
              >
                Black
              </button>
            </li>
            <li>
              <button
                className={`sidenav__filter-btn ${activeColor === 'Dark Blue' ? 'active' : ''}`}
                onClick={() => handleColorFilter('Dark Blue')}
              >
                Dark Blue
              </button>
            </li>
          </ul>
        </div>

        {/* Size Section */}
        <div className="sidenav__section">
          <h3 className="sidenav__section-title">Sizes</h3>
          <div className="sidenav__size-grid">
            {[28, 30, 32, 34, 36, 38, 40].map(size => (
              <button
                key={size}
                className={`sidenav__size-btn ${isActiveSize(size) ? 'active' : ''}`}
                onClick={() => handleSizeFilter(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </nav>
    </aside>
  );
};

export default SideNav;