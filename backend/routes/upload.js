const express = require('express');
const router = express.Router();
const { upload, getFileUrl, deleteFile, getFilenameFromUrl } = require('../middleware/uploadHandler');
const { verifyToken } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/responseHandler');

/**
 * POST /api/upload/image
 * Upload a single image (admin only)
 * Required: Authentication token
 * Body: multipart/form-data with 'image' field
 */
router.post('/image', verifyToken, upload.single('image'), async (req, res) => {
  try {
    // Check admin status
    if (!req.user || req.user.role !== 'admin') {
      // Delete uploaded file if not admin
      if (req.file) {
        deleteFile(req.file.filename);
      }
      return sendError(res, 'Only admins can upload images', 403);
    }

    if (!req.file) {
      return sendError(res, 'No image file provided', 400);
    }

    const imageUrl = getFileUrl(req.file.filename);

    return sendSuccess(
      res,
      {
        filename: req.file.filename,
        url: imageUrl,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
      'Image uploaded successfully',
      200
    );
  } catch (error) {
    console.error('Image upload error:', error);

    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.filename);
    }

    return sendError(res, 'Failed to upload image', 500, error);
  }
});

/**
 * POST /api/upload/images
 * Upload multiple images (admin only)
 * Required: Authentication token
 * Body: multipart/form-data with 'images' field (multiple)
 */
router.post('/images', verifyToken, upload.array('images', 10), async (req, res) => {
  try {
    // Check admin status
    if (!req.user || req.user.role !== 'admin') {
      // Delete uploaded files if not admin
      if (req.files && req.files.length > 0) {
        req.files.forEach((file) => deleteFile(file.filename));
      }
      return sendError(res, 'Only admins can upload images', 403);
    }

    if (!req.files || req.files.length === 0) {
      return sendError(res, 'No image files provided', 400);
    }

    const uploadedImages = req.files.map((file) => ({
      filename: file.filename,
      url: getFileUrl(file.filename),
      size: file.size,
      mimetype: file.mimetype,
    }));

    return sendSuccess(
      res,
      {
        count: uploadedImages.length,
        images: uploadedImages,
      },
      `${uploadedImages.length} images uploaded successfully`,
      200
    );
  } catch (error) {
    console.error('Multiple images upload error:', error);

    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => deleteFile(file.filename));
    }

    return sendError(res, 'Failed to upload images', 500, error);
  }
});

/**
 * DELETE /api/upload/:filename
 * Delete an uploaded image (admin only)
 * Required: Authentication token
 */
router.delete('/:filename', verifyToken, async (req, res) => {
  try {
    // Check admin status
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 'Only admins can delete images', 403);
    }

    const { filename } = req.params;

    // Basic validation - prevent path traversal
    if (filename.includes('..') || filename.includes('/')) {
      return sendError(res, 'Invalid filename', 400);
    }

    deleteFile(filename);

    return sendSuccess(res, { filename }, 'Image deleted successfully', 200);
  } catch (error) {
    console.error('Image deletion error:', error);
    return sendError(res, 'Failed to delete image', 500, error);
  }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'FILE_TOO_LARGE') {
      return sendError(res, 'File size exceeds 5MB limit', 413);
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return sendError(res, 'Too many files. Maximum 10 files allowed', 413);
    }
    return sendError(res, 'File upload error: ' + error.message, 400);
  } else if (error) {
    return sendError(res, error.message, 400);
  }
  next();
});

module.exports = router;
