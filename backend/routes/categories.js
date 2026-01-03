const express = require('express')
const Category = require('../models/Category')
const { verifyToken } = require('../middleware/auth')
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler')

const router = express.Router()

/**
 * GET /api/categories/active
 * Get only active categories (no pagination)
 */
router.get('/active', async (req, res) => {
  try {
    const categories = await Category.getActiveCategories()
    sendSuccess(res, categories, 'Active categories retrieved successfully')
  } catch (error) {
    sendError(res, error.message, 500)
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
    sendSuccess(res, categories, 'Categories reordered successfully')
  } catch (error) {
    sendError(res, error.message, 400)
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

    sendPaginatedSuccess(res, categories, total, parseInt(limit), parseInt(skip), 'Categories retrieved successfully')
  } catch (error) {
    sendError(res, error.message, 500)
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
    sendSuccess(res, category, 'Category created successfully', 201)
  } catch (error) {
    if (error.code === 11000) {
      return sendError(res, 'Category with this name or slug already exists', 409)
    }
    sendError(res, error.message, 400)
  }
})

/**
 * GET /api/categories/:slug
 * Get single category by slug
 */
router.get('/:slug', async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() })

    if (!category) {
      return sendError(res, 'Category not found', 404)
    }

    category.productCount = await category.getProductCount()
    sendSuccess(res, category, 'Category retrieved successfully')
  } catch (error) {
    sendError(res, error.message, 500)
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
    sendSuccess(res, category, 'Category updated successfully')
  } catch (error) {
    if (error.code === 11000) {
      return sendError(res, 'Category with this name or slug already exists', 409)
    }
    sendError(res, error.message, 400)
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
    sendSuccess(res, { deletedId: category._id }, 'Category deleted successfully')
  } catch (error) {
    sendError(res, error.message, 400)
  }
})

module.exports = router

