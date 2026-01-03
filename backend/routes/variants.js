const express = require('express');
const router = express.Router({ mergeParams: true });
const Product = require('../models/Product');
const { verifyToken } = require('../middleware/auth');

// Middleware: Check if product exists
const checkProductExists = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    req.product = product;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /products/:productId/variants - Get all variants for a product
router.get('/', checkProductExists, (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        productId: req.product._id,
        variants: req.product.variants,
        totalVariants: req.product.variants.length,
        totalStock: req.product.getTotalVariantStock(),
        availableSizes: [...new Set(req.product.variants.map(v => v.size))],
        availableColors: [...new Set(req.product.variants.map(v => v.color))]
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /products/:productId/variants/:variantId - Get specific variant
router.get('/:variantId', checkProductExists, (req, res) => {
  try {
    const variant = req.product.variants.id(req.params.variantId);
    if (!variant) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }
    res.json({ success: true, data: variant });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /products/:productId/variants - Create new variant (admin)
router.post('/', verifyToken, checkProductExists, async (req, res) => {
  try {
    // Check admin authorization
    const reqUser = req.user;
    if (!reqUser || reqUser.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized - admin only' });
    }

    const { size, color, stock, sku, price, image } = req.body;

    // Validation
    if (!size || !color || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide size, color, and stock'
      });
    }

    // Check if variant already exists
    const existingVariant = req.product.variants.find(
      v => v.size === size && v.color === color
    );

    if (existingVariant) {
      return res.status(409).json({
        success: false,
        message: 'This size/color variant already exists'
      });
    }

    // Create new variant
    const newVariant = {
      size,
      color,
      stock: parseInt(stock),
      isActive: true
    };

    if (sku) newVariant.sku = sku;
    if (price) newVariant.price = parseFloat(price);
    if (image) newVariant.image = image;

    req.product.variants.push(newVariant);
    await req.product.save();

    // Update product's sizes and colors arrays
    const sizes = [...new Set(req.product.variants.map(v => v.size))];
    const colors = [...new Set(req.product.variants.map(v => v.color))];
    
    await Product.findByIdAndUpdate(
      req.product._id,
      { sizes, colors },
      { new: true }
    );

    res.status(201).json({
      success: true,
      message: 'Variant created successfully',
      data: newVariant
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /products/:productId/variants/:variantId - Update variant (admin)
router.put('/:variantId', verifyToken, checkProductExists, async (req, res) => {
  try {
    // Check admin authorization
    const reqUser = req.user;
    if (!reqUser || reqUser.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized - admin only' });
    }

    const variant = req.product.variants.id(req.params.variantId);
    if (!variant) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    const { size, color, stock, sku, price, image, isActive } = req.body;

    // Update fields if provided
    if (size !== undefined) variant.size = size;
    if (color !== undefined) variant.color = color;
    if (stock !== undefined) variant.stock = parseInt(stock);
    if (sku !== undefined) variant.sku = sku;
    if (price !== undefined) variant.price = parseFloat(price);
    if (image !== undefined) variant.image = image;
    if (isActive !== undefined) variant.isActive = isActive;

    await req.product.save();

    // Update product's sizes and colors arrays
    const sizes = [...new Set(req.product.variants.map(v => v.size))];
    const colors = [...new Set(req.product.variants.map(v => v.color))];
    
    await Product.findByIdAndUpdate(
      req.product._id,
      { sizes, colors },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Variant updated successfully',
      data: variant
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /products/:productId/variants/:variantId - Delete variant (admin)
router.delete('/:variantId', verifyToken, checkProductExists, async (req, res) => {
  try {
    // Check admin authorization
    const reqUser = req.user;
    if (!reqUser || reqUser.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized - admin only' });
    }

    const variant = req.product.variants.id(req.params.variantId);
    if (!variant) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    variant.deleteOne();
    await req.product.save();

    // Update product's sizes and colors arrays
    const sizes = [...new Set(req.product.variants.map(v => v.size))];
    const colors = [...new Set(req.product.variants.map(v => v.color))];
    
    await Product.findByIdAndUpdate(
      req.product._id,
      { sizes, colors },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Variant deleted successfully'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /products/:productId/variants/check-stock - Check if specific variant is in stock
router.post('/check-stock', checkProductExists, async (req, res) => {
  try {
    const { size, color } = req.body;

    if (!size || !color) {
      return res.status(400).json({
        success: false,
        message: 'Please provide size and color'
      });
    }

    const hasStock = req.product.checkVariantStock(size, color);
    const variant = req.product.getVariant(size, color);

    res.json({
      success: true,
      data: {
        inStock: hasStock,
        stock: variant ? variant.stock : 0,
        variant: variant || null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /products/:productId/variants/batch - Bulk create variants (admin)
router.post('/batch', verifyToken, checkProductExists, async (req, res) => {
  try {
    // Check admin authorization
    const reqUser = req.user;
    if (!reqUser || reqUser.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized - admin only' });
    }

    const { variants } = req.body;

    if (!Array.isArray(variants) || variants.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide array of variants'
      });
    }

    const createdVariants = [];
    const errors = [];

    for (let i = 0; i < variants.length; i++) {
      const { size, color, stock, sku, price, image } = variants[i];

      if (!size || !color || stock === undefined) {
        errors.push(`Variant ${i + 1}: Missing required fields (size, color, stock)`);
        continue;
      }

      // Check if already exists
      if (req.product.variants.find(v => v.size === size && v.color === color)) {
        errors.push(`Variant ${i + 1}: Size ${size} / Color ${color} already exists`);
        continue;
      }

      const newVariant = {
        size,
        color,
        stock: parseInt(stock),
        isActive: true
      };

      if (sku) newVariant.sku = sku;
      if (price) newVariant.price = parseFloat(price);
      if (image) newVariant.image = image;

      req.product.variants.push(newVariant);
      createdVariants.push(newVariant);
    }

    if (createdVariants.length > 0) {
      await req.product.save();

      // Update product's sizes and colors arrays
      const sizes = [...new Set(req.product.variants.map(v => v.size))];
      const colors = [...new Set(req.product.variants.map(v => v.color))];
      
      await Product.findByIdAndUpdate(
        req.product._id,
        { sizes, colors },
        { new: true }
      );
    }

    res.status(createdVariants.length > 0 ? 201 : 400).json({
      success: createdVariants.length > 0,
      message: `${createdVariants.length} variants created${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
      data: {
        created: createdVariants,
        errors: errors.length > 0 ? errors : undefined
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
