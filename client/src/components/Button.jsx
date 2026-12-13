import React from 'react';
import './Button.css';

/**
 * Button Component
 * Reusable button with primary and secondary variants
 *
 * @param {string} variant - 'primary' or 'secondary'
 * @param {string} size - 'sm', 'md', 'lg'
 * @param {boolean} disabled - disable button
 * @param {function} onClick - click handler
 * @param {string} className - additional classes
 * @param {ReactNode} children - button content
 */
const Button = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  const baseClasses = `btn btn--${variant} btn--${size} ${className}`.trim();

  return (
    <button
      type={type}
      className={baseClasses}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;