const express = require('express')
const mongoose = require('mongoose')
const Category = require('../models/Category')
const { verifyToken } = require('../middleware/auth')
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler')

const router = express.Router()

// Default categories for offline mode
const defaultCategories = [
  { _id: '1', name: 'T-Shirts', slug: 'tshirts', description: 'Premium t-shirts', icon: '👕', order: 1, isActive: true },
  { _id: '2', name: 'Hoodies', slug: 'hoodies', description: 'Cozy hoodies', icon: '🧥', order: 2, isActive: true },
  { _id: '3', name: 'Jackets', slug: 'jackets', description: 'Stylish jackets', icon: '🧥', order: 3, isActive: true },
  { _id: '4', name: 'Pants', slug: 'pants', description: 'Denim & casual pants', icon: '👖', order: 4, isActive: true },
  { _id: '5', name: 'Accessories', slug: 'accessories', description: 'Bags, hats, and more', icon: '🎒', order: 5, isActive: true }
]

// Helper to check if DB is connected
const isDbConnected = () => mongoose.connection.readyState === 1

/**
 * GET /api/categories/active
 * Get only active categories (no pagination)
 */
router.get('/active', async (req, res) => {
  try {
    if (!isDbConnected()) {
      return sendSuccess(res, defaultCategories.filter(c => c.isActive), 'Active categories (offline mode)', 200, { offline: true })
    }
    const categories = await Category.getActiveCategories()
    return sendSuccess(res, categories, 'Active categories retrieved successfully', 200)
  } catch (error) {
    console.error('Categories active error:', error)
    if (!isDbConnected()) {
      return sendSuccess(res, defaultCategories.filter(c => c.isActive), 'Active categories (fallback)', 200, { offline: true })
    }
    return sendError(res, error.message, 500)
  }
})

/**
 * POST /api/categories/reorder
 * Reorder categories
 * Required: Admin authentication
 * Body: [{ slug: string, order: number }, ...]
 */
router.post('/reorder', verifyToken, async (req, res) => {
  try {
    const user = req.user

    if (!user || user.role !== 'admin') {
      return sendError(res, 'Admin authorization required', 403)
    }

    const categoryOrders = req.body

    if (!Array.isArray(categoryOrders) || categoryOrders.length === 0) {
      return sendError(res, 'Array of category orders is required', 400)
    }

    // Update all categories
    for (let item of categoryOrders) {
      await Category.updateOne(
        { slug: item.slug.toLowerCase() },
        { order: parseInt(item.order) }
      )
    }

    const categories = await Category.find().sort({ order: 1 })
    return sendSuccess(res, categories, 'Categories reordered successfully', 200)
  } catch (error) {
    return sendError(res, error.message, 400)
  }
})

/**
 * GET /api/categories
 * Get all categories with optional filtering and pagination
 * Query params:
 * - search: Search by name
 * - active: Filter by active status (true/false)
 * - limit: Items per page (default: 50)
 * - skip: Pagination offset (default: 0)
 */
router.get('/', async (req, res) => {
  try {
    const { search, active, limit = 50, skip = 0 } = req.query

    // Offline mode fallback
    if (!isDbConnected()) {
      let offlineCategories = [...defaultCategories]

      if (search) {
        const searchLower = search.toLowerCase()
        offlineCategories = offlineCategories.filter(c =>
          c.name.toLowerCase().includes(searchLower) ||
          c.slug.toLowerCase().includes(searchLower)
        )
      }

      if (active !== undefined) {
        offlineCategories = offlineCategories.filter(c => c.isActive === (active === 'true'))
      }

      offlineCategories.sort((a, b) => a.order - b.order)

      const paginated = offlineCategories.slice(parseInt(skip), parseInt(skip) + parseInt(limit))
      return sendSuccess(res, paginated, 'Categories retrieved (offline mode)', 200, {
        total: offlineCategories.length,
        page: parseInt(skip) + 1,
        pages: Math.ceil(offlineCategories.length / limit),
        limit: parseInt(limit),
        offline: true
      })
    }

    let filter = {}

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ]
    }

    if (active !== undefined) {
      filter.isActive = active === 'true'
    }

    const total = await Category.countDocuments(filter)
    const categories = await Category.find(filter)
      .sort({ order: 1, name: 1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))

    // Add product counts
    for (let category of categories) {
      category.productCount = await category.getProductCount()
    }

    return sendSuccess(res, categories, 'Categories retrieved successfully', 200, {
      total,
      page: parseInt(skip) + 1,
      pages: Math.ceil(total / limit),
      limit: parseInt(limit)
    })
  } catch (error) {
    console.error('Categories fetch error:', error)
    if (!isDbConnected()) {
      return sendSuccess(res, defaultCategories, 'Categories retrieved (fallback)', 200, { offline: true })
    }
    return sendError(res, error.message, 500)
  }
})

/**
 * POST /api/categories
 * Create new category
 * Required: Admin authentication
 * Body: { name, description?, image?, icon?, order? }
 */
router.post('/', verifyToken, async (req, res) => {
  try {
    const user = req.user

    if (!user || user.role !== 'admin') {
      return sendError(res, 'Admin authorization required', 403)
    }

    const { name, description, image, icon, order } = req.body

    if (!name || name.trim() === '') {
      return sendError(res, 'Category name is required', 400)
    }

    // Check if category already exists
    const existing = await Category.findOne({
      $or: [
        { name: { $regex: `^${name}$`, $options: 'i' } },
        { slug: name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') }
      ]
    })

    if (existing) {
      return sendError(res, 'Category already exists', 409)
    }

    const category = new Category({
      name: name.trim(),
      description: description?.trim() || '',
      image: image || null,
      icon: icon || '📦',
      order: order !== undefined ? parseInt(order) : 0
    })

    await category.save()
    return sendSuccess(res, category, 'Category created successfully', 201)
  } catch (error) {
    if (error.code === 11000) {
      return sendError(res, 'Category with this name or slug already exists', 409)
    }
    return sendError(res, error.message, 400)
  }
})

/**
 * GET /api/categories/:slug
 * Get single category by slug
 */
router.get('/:slug', async (req, res) => {
  try {
    if (!isDbConnected()) {
      const cat = defaultCategories.find(c => c.slug === req.params.slug.toLowerCase())
      if (!cat) {
        return sendError(res, 'Category not found', 404)
      }
      return sendSuccess(res, { ...cat, productCount: 0 }, 'Category retrieved (offline mode)', 200, { offline: true })
    }

    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() })

    if (!category) {
      return sendError(res, 'Category not found', 404)
    }

    category.productCount = await category.getProductCount()
    return sendSuccess(res, category, 'Category retrieved successfully', 200)
  } catch (error) {
    console.error('Category fetch error:', error)
    if (!isDbConnected()) {
      const cat = defaultCategories.find(c => c.slug === req.params.slug.toLowerCase())
      if (cat) {
        return sendSuccess(res, { ...cat, productCount: 0 }, 'Category retrieved (fallback)', 200, { offline: true })
      }
    }
    return sendError(res, error.message, 500)
  }
})

/**
 * PUT /api/categories/:slug
 * Update category
 * Required: Admin authentication
 * Body: { name?, description?, image?, icon?, order?, isActive? }
 */
router.put('/:slug', verifyToken, async (req, res) => {
  try {
    const user = req.user

    if (!user || user.role !== 'admin') {
      return sendError(res, 'Admin authorization required', 403)
    }

    const { name, description, image, icon, order, isActive } = req.body
    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() })

    if (!category) {
      return sendError(res, 'Category not found', 404)
    }

    // Update fields
    if (name) {
      category.name = name.trim()
    }
    if (description !== undefined) {
      category.description = description.trim()
    }
    if (image !== undefined) {
      category.image = image
    }
    if (icon !== undefined) {
      category.icon = icon
    }
    if (order !== undefined) {
      category.order = parseInt(order)
    }
    if (isActive !== undefined) {
      category.isActive = isActive
    }

    await category.save()
    return sendSuccess(res, category, 'Category updated successfully', 200)
  } catch (error) {
    if (error.code === 11000) {
      return sendError(res, 'Category with this name or slug already exists', 409)
    }
    return sendError(res, error.message, 400)
  }
})

/**
 * DELETE /api/categories/:slug
 * Delete category
 * Required: Admin authentication
 * Note: Cannot delete if category has products
 */
router.delete('/:slug', verifyToken, async (req, res) => {
  try {
    const user = req.user

    if (!user || user.role !== 'admin') {
      return sendError(res, 'Admin authorization required', 403)
    }

    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() })

    if (!category) {
      return sendError(res, 'Category not found', 404)
    }

    // Check if category has products
    const productCount = await category.getProductCount()
    if (productCount > 0) {
      return sendError(res, `Cannot delete category with ${productCount} product(s)`, 409)
    }

    await Category.deleteOne({ _id: category._id })
    return sendSuccess(res, { deletedId: category._id }, 'Category deleted successfully', 200)
  } catch (error) {
    return sendError(res, error.message, 400)
  }
})

module.exports = router