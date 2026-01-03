/**
 * Validation Utilities
 * Helper functions for input validation with detailed error context
 */

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // At least 6 characters
  return password && password.length >= 6;
};

const validateProductInput = (data) => {
  const errors = [];
  const fieldErrors = {};

  if (!data.name || data.name.trim().length === 0) {
    const err = 'Product name is required';
    errors.push(err);
    fieldErrors.name = { message: err, received: data.name, expected: 'non-empty string' };
  } else if (data.name.trim().length > 100) {
    const err = 'Product name cannot exceed 100 characters';
    errors.push(err);
    fieldErrors.name = { message: err, received: data.name.length, expected: 'max 100 characters' };
  }

  if (!data.price && data.price !== 0) {
    const err = 'Valid product price is required';
    errors.push(err);
    fieldErrors.price = { message: err, received: data.price, expected: 'number >= 0' };
  } else if (typeof data.price !== 'number' || data.price < 0) {
    const err = 'Price must be a positive number';
    errors.push(err);
    fieldErrors.price = { message: err, received: data.price, expected: 'number >= 0' };
  }

  if (!data.category || data.category.trim().length === 0) {
    const err = 'Category is required';
    errors.push(err);
    fieldErrors.category = { message: err, received: data.category, expected: 'one of: jeans, jackets, shirts, accessories' };
  }

  if (!data.stock && data.stock !== 0) {
    const err = 'Valid stock quantity is required';
    errors.push(err);
    fieldErrors.stock = { message: err, received: data.stock, expected: 'number >= 0' };
  } else if (typeof data.stock !== 'number' || data.stock < 0) {
    const err = 'Stock must be a non-negative number';
    errors.push(err);
    fieldErrors.stock = { message: err, received: data.stock, expected: 'number >= 0' };
  }

  if (data.description && data.description.length > 1000) {
    const err = 'Description cannot exceed 1000 characters';
    errors.push(err);
    fieldErrors.description = { message: err, received: data.description.length, expected: 'max 1000 characters' };
  }

  return {
    isValid: errors.length === 0,
    errors,
    fieldErrors
  };
};

const validateOrderInput = (data) => {
  const errors = [];
  const fieldErrors = {};

  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    const err = 'Order must contain at least one item';
    errors.push(err);
    fieldErrors.items = { message: err, received: data.items, expected: 'non-empty array' };
  }

  if (!data.totalPrice || data.totalPrice <= 0) {
    const err = 'Valid total price is required';
    errors.push(err);
    fieldErrors.totalPrice = { message: err, received: data.totalPrice, expected: 'number > 0' };
  }

  if (!data.shippingAddress || data.shippingAddress.trim().length === 0) {
    const err = 'Shipping address is required';
    errors.push(err);
    fieldErrors.shippingAddress = { message: err, received: data.shippingAddress, expected: 'non-empty string' };
  }

  return {
    isValid: errors.length === 0,
    errors,
    fieldErrors
  };
};

module.exports = {
  validateEmail,
  validatePassword,
  validateProductInput,
  validateOrderInput
};
