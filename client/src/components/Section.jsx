import React from 'react';
import './Section.css';

/**
 * Section Component
 * Reusable section wrapper with consistent padding and background variants
 *
 * @param {string} bgVariant - 'white', 'cream', 'primary', 'inverse'
 * @param {ReactNode} children - section content
 * @param {string} className - additional classes
 * @param {string} id - section ID for anchor links
 */
const Section = ({
  bgVariant = 'white',
  children,
  className = '',
  id,
  ...props
}) => {
  const sectionClasses = [
    'section',
    `section--${bgVariant}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <section
      id={id}
      className={sectionClasses}
      {...props}
    >
      <div className="container">
        {children}
      </div>
    </section>
  );
};

export default Section;