const express = require('express')
const multer = require('multer')
const csv = require('csv-parse')
const fs = require('fs')
const path = require('path')
const { verifyToken } = require('../middleware/auth')
const Product = require('../models/Product')
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler')

const router = express.Router()

// Configure multer for CSV uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = path.join(__dirname, '../../uploads')
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true })
    }
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, 'import-' + uniqueSuffix + '.csv')
  }
})

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
    cb(null, true)
  } else {
    cb(new Error('Only CSV files are allowed'), false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
})

// Validate CSV row
const validateProductRow = (row, rowNumber) => {
  const errors = []

  if (!row.name || row.name.trim() === '') {
    errors.push(`Row ${rowNumber}: Product name is required`)
  }

  if (!row.price || isNaN(parseFloat(row.price)) || parseFloat(row.price) < 0) {
    errors.push(`Row ${rowNumber}: Valid price is required`)
  }

  if (row.category && !['jeans', 'jackets', 'shirts', 'accessories'].includes(row.category.toLowerCase())) {
    errors.push(`Row ${rowNumber}: Category must be one of: jeans, jackets, shirts, accessories`)
  }

  if (row.stock && isNaN(parseInt(row.stock))) {
    errors.push(`Row ${rowNumber}: Stock must be a number`)
  }

  if (row.rating && (isNaN(parseFloat(row.rating)) || parseFloat(row.rating) < 0 || parseFloat(row.rating) > 5)) {
    errors.push(`Row ${rowNumber}: Rating must be between 0 and 5`)
  }

  if (row.reviews && isNaN(parseInt(row.reviews))) {
    errors.push(`Row ${rowNumber}: Reviews must be a number`)
  }

  return errors
}

// Parse and import CSV
const parseAndImportCSV = async (filePath) => {
  return new Promise((resolve, reject) => {
    const results = []
    const errors = []
    let rowNumber = 1

    const parser = csv.parse({
      columns: true, // Use first row as headers
      skip_empty_lines: true,
      trim: true
    })

    parser.on('data', (row) => {
      rowNumber++
      
      // Validate row
      const validationErrors = validateProductRow(row, rowNumber)
      if (validationErrors.length > 0) {
        errors.push(...validationErrors)
        return
      }

      // Transform row to product object
      const product = {
        name: row.name.trim(),
        description: row.description ? row.description.trim() : '',
        price: parseFloat(row.price),
        category: row.category ? row.category.toLowerCase() : 'accessories',
        image: row.image || '👕',
        stock: row.stock ? parseInt(row.stock) : 0,
        rating: row.rating ? parseFloat(row.rating) : 0,
        reviews: row.reviews ? parseInt(row.reviews) : 0
      }

      results.push(product)
    })

    parser.on('error', (error) => {
      reject(new Error(`CSV parsing error: ${error.message}`))
    })

    parser.on('end', async () => {
      if (errors.length > 0) {
        reject(new Error(errors.join('; ')))
      }

      // Save to database
      try {
        const imported = await Product.insertMany(results, { ordered: false })
        resolve({
          imported: imported.length,
          total: results.length,
          products: imported
        })
      } catch (dbError) {
        // Handle partial failures
        const successCount = dbError.insertedDocs ? dbError.insertedDocs.length : 0
        if (successCount > 0) {
          resolve({
            imported: successCount,
            total: results.length,
            products: dbError.insertedDocs || [],
            warning: `Imported ${successCount} out of ${results.length} products. Some products may have duplicate SKUs or other conflicts.`
          })
        } else {
          reject(dbError)
        }
      }
    })

    fs.createReadStream(filePath).pipe(parser)
  })
}

/**
 * POST /api/import/csv
 * Upload and import products from CSV file
 * Required: Admin authentication
 * 
 * CSV Format (headers required):
 * name, price, category, description, stock, rating, reviews, image
 * 
 * Example:
 * name,price,category,description,stock,rating,reviews,image
 * "Classic Denim",45.99,jeans,"Blue denim jeans",50,4.5,120,👖
 */
router.post('/csv', verifyToken, upload.single('file'), async (req, res) => {
  try {
    // Check admin authorization
    const user = req.user
    if (!user || user.role !== 'admin') {
      // Clean up file
      if (req.file) {
        fs.unlinkSync(req.file.path)
      }
      return sendError(res, 'Admin authorization required', 403)
    }

    if (!req.file) {
      return sendError(res, 'No CSV file provided', 400)
    }

    // Parse and import CSV
    const result = await parseAndImportCSV(req.file.path)

    // Clean up file after processing
    fs.unlinkSync(req.file.path)

    // Return success
    sendSuccess(res, {
      message: `Successfully imported ${result.imported} products`,
      imported: result.imported,
      total: result.total,
      warning: result.warning || null,
      products: result.products.map(p => ({
        _id: p._id,
        name: p.name,
        price: p.price,
        category: p.category
      }))
    }, 'Products imported successfully')
  } catch (error) {
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path)
      } catch (e) {
        // Ignore cleanup errors
      }
    }

    sendError(res, error.message, 400)
  }
})

/**
 * POST /api/import/preview
 * Preview CSV without importing
 * Required: Admin authentication
 * 
 * Returns:
 * - headers: CSV column names
 * - preview: First 5 rows of data
 * - validationErrors: Any validation issues found
 */
router.post('/preview', verifyToken, upload.single('file'), async (req, res) => {
  try {
    // Check admin authorization
    const user = req.user
    if (!user || user.role !== 'admin') {
      if (req.file) {
        fs.unlinkSync(req.file.path)
      }
      return sendError(res, 'Admin authorization required', 403)
    }

    if (!req.file) {
      return sendError(res, 'No CSV file provided', 400)
    }

    const preview = []
    const errors = []
    let rowNumber = 1
    let headers = []

    return new Promise((resolve, reject) => {
      const parser = csv.parse({
        columns: true,
        skip_empty_lines: true,
        trim: true
      })

      parser.on('data', (row) => {
        rowNumber++

        if (rowNumber === 2) {
          headers = Object.keys(row)
        }

        // Only keep first 5 rows for preview
        if (preview.length < 5) {
          const validationErrors = validateProductRow(row, rowNumber)
          if (validationErrors.length > 0) {
            errors.push(...validationErrors)
          }
          preview.push({
            name: row.name,
            price: row.price,
            category: row.category,
            stock: row.stock || 0
          })
        }
      })

      parser.on('error', (error) => {
        fs.unlinkSync(req.file.path)
        sendError(res, `CSV parsing error: ${error.message}`, 400)
        resolve()
      })

      parser.on('end', () => {
        fs.unlinkSync(req.file.path)
        sendSuccess(res, {
          headers,
          preview,
          validationErrors: errors.length > 0 ? errors : null,
          totalRows: rowNumber - 1
        }, 'Preview generated')
        resolve()
      })

      fs.createReadStream(req.file.path).pipe(parser)
    })
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path)
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    sendError(res, error.message, 400)
  }
})

/**
 * GET /api/import/template
 * Download CSV template for bulk import
 */
router.get('/template', (req, res) => {
  const csvContent = `name,price,category,description,stock,rating,reviews,image
"Classic Blue Denim",45.99,jeans,"High-quality blue denim jeans",50,4.5,120,👖
"Leather Jacket",120.00,jackets,"Premium black leather jacket",10,4.8,85,🧥
"Cotton T-Shirt",20.00,shirts,"Comfortable everyday cotton shirt",100,4.2,45,👕
"Silk Scarf",35.50,accessories,"Elegant silk scarf",25,4.7,60,🧣`

  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename="products-template.csv"')
  res.send(csvContent)
})

module.exports = router
