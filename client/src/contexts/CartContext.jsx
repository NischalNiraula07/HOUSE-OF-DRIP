import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    // Initialize from localStorage if available
    try {
      const stored = localStorage.getItem('cartItems');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('cartItems', JSON.stringify(cartItems));
    } catch {
      // LocalStorage not available
    }
  }, [cartItems]);

  const addToCart = (product, selectedSize) => {
    setCartItems(prev => {
      const existing = prev.find(
        item => item.product._id === product._id && item.size === selectedSize
      );
      if (existing) {
        return prev.map(item =>
          item.product._id === product._id && item.size === selectedSize
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, size: selectedSize, quantity: 1 }];
    });
  };

  const removeFromCart = (productId, size) => {
    setCartItems(prev => prev.filter(
      item => !(item.product._id === productId && item.size === size)
    ));
  };

  const updateQuantity = (productId, size, quantity) => {
    setCartItems((prev) => {
      if (quantity < 1) {
        return prev.filter((item) => !(item.product._id === productId && item.size === size));
      }
      return prev.map((item) =>
        item.product._id === productId && item.size === size
          ? { ...item, quantity: Math.floor(quantity) }
          : item
      );
    });
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + (item.product.salePrice || item.product.price) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};