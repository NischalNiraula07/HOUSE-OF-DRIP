const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcryptjs = require('bcryptjs');
const User = require('../models/User');
const { sendSuccess, sendError, sendValidationError } = require('../utils/responseHandler');
const { validateEmail, validatePassword } = require('../utils/validators');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// User Registration
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Comprehensive validation
    const errors = [];
    
    if (!name || name.trim().length === 0) {
      errors.push('Name is required');
    }
    
    if (!email || !validateEmail(email)) {
      errors.push('Valid email address is required');
    }
    
    if (!password || !validatePassword(password)) {
      errors.push('Password must be at least 6 characters long');
    }
    
    if (!confirmPassword) {
      errors.push('Password confirmation is required');
    }
    
    if (password && confirmPassword && password !== confirmPassword) {
      errors.push('Passwords do not match');
    }

    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 'Email already registered. Please use another email or try logging in.', 409);
    }

    // Create new user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase(),
      password
    });
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    sendSuccess(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }, 'Account created successfully! Welcome to HOD.', 201);
  } catch (error) {
    console.error('Registration error:', error);
    sendError(res, 'Failed to create account. Please try again.', 500, error);
  }
});

// User Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    const errors = [];
    
    if (!email || !validateEmail(email)) {
      errors.push('Valid email address is required');
    }
    
    if (!password) {
      errors.push('Password is required');
    }

    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    // Find user and select password field
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return sendError(res, 'Invalid email or password. Please check and try again.', 401);
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      return sendError(res, 'Invalid email or password. Please check and try again.', 401);
    }

    // Generate token
    const token = generateToken(user._id);

    sendSuccess(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }, `Welcome back, ${user.name}!`);
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, 'Login failed. Please try again.', 500, error);
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return sendError(res, 'Authentication token is required. Please login first.', 401);
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return sendError(res, 'Invalid or expired token. Please login again.', 401, err);
    }

    const user = await User.findById(decoded.userId);

    if (!user) {
      return sendError(res, 'User not found.', 404);
    }

    sendSuccess(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address
      }
    }, 'User information retrieved successfully');
  } catch (error) {
    console.error('Get user error:', error);
    sendError(res, 'Failed to retrieve user information.', 500, error);
  }
});

module.exports = router;
