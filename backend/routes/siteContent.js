const express = require('express');
const router = express.Router();
const SiteContent = require('../models/SiteContent');
const { verifyToken } = require('../middleware/auth');
const { validateSiteContent } = require('../utils/validators');
const { sendSuccess, sendError } = require('../utils/responseHandler');

/**
 * GET /api/site-content
 * Retrieve all site content (public endpoint)
 */
router.get('/', async (req, res) => {
  try {
    const content = await SiteContent.findOrCreate();
    return sendSuccess(res, content, 'Site content retrieved successfully', 200);
  } catch (error) {
    console.error('Error fetching site content:', error);
    return sendError(res, 'Failed to retrieve site content', 500, error);
  }
});

/**
 * GET /api/site-content/:section
 * Retrieve specific section content
 */
router.get('/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const validSections = ['hero', 'about', 'footer', 'newsletter', 'seo'];

    if (!validSections.includes(section)) {
      return sendError(res, 400, `Invalid section. Must be one of: ${validSections.join(', ')}`);
    }

    const content = await SiteContent.findOrCreate();
    const sectionData = content[section];

    if (!sectionData) {
      return sendError(res, `Section "${section}" not found`, 404);
    }

    return sendSuccess(res, { [section]: sectionData }, `${section} content retrieved successfully`, 200);
  } catch (error) {
    console.error('Error fetching section content:', error);
    return sendError(res, 'Failed to retrieve section content', 500, error);
  }
});

/**
 * PUT /api/site-content
 * Update entire site content (admin only)
 */
router.put('/', verifyToken, async (req, res) => {
  try {
    // Check admin status
    if (req.user.role !== 'admin') {
      return sendError(res, 'Only admins can update site content', 403);
    }

    const { hero, about, footer, newsletter, seo } = req.body;

    // Validate content
    const validation = validateSiteContent({ hero, about, footer, newsletter, seo });
    if (!validation.valid) {
      return sendError(res, 'Validation failed', 400);
    }

    let content = await SiteContent.findOne({});
    if (!content) {
      content = new SiteContent();
    }

    // Update fields if provided
    if (hero) content.hero = { ...content.hero, ...hero };
    if (about) content.about = { ...content.about, ...about };
    if (footer) content.footer = { ...content.footer, ...footer };
    if (newsletter) content.newsletter = { ...content.newsletter, ...newsletter };
    if (seo) content.seo = { ...content.seo, ...seo };

    content.updatedBy = req.user.id;

    await content.save();

    return sendSuccess(res, content, 'Site content updated successfully', 200);
  } catch (error) {
    console.error('Error updating site content:', error);
    return sendError(res, 'Failed to update site content', 500, error);
  }
});

/**
 * PATCH /api/site-content/:section
 * Update specific section (admin only)
 */
router.patch('/:section', verifyToken, async (req, res) => {
  try {
    // Check admin status
    if (req.user.role !== 'admin') {
      return sendError(res, 'Only admins can update site content', 403);
    }

    const { section } = req.params;
    const validSections = ['hero', 'about', 'footer', 'newsletter', 'seo'];

    if (!validSections.includes(section)) {
      return sendError(res, `Invalid section. Must be one of: ${validSections.join(', ')}`, 400);
    }

    let content = await SiteContent.findOne({});
    if (!content) {
      content = new SiteContent();
    }

    // Update the specific section
    content[section] = { ...content[section], ...req.body };
    content.updatedBy = req.user.id;

    await content.save();

    return sendSuccess(res, { [section]: content[section] }, `${section} updated successfully`, 200);
  } catch (error) {
    console.error('Error updating section:', error);
    return sendError(res, 'Failed to update section', 500, error);
  }
});

/**
 * POST /api/site-content/reset/:section
 * Reset section to defaults (admin only)
 */
router.post('/reset/:section', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return sendError(res, 'Only admins can reset site content', 403);
    }

    const { section } = req.params;
    const validSections = ['hero', 'about', 'footer', 'newsletter', 'seo'];

    if (!validSections.includes(section)) {
      return sendError(res, `Invalid section. Must be one of: ${validSections.join(', ')}`, 400);
    }

    let content = await SiteContent.findOne({});
    if (!content) {
      content = new SiteContent();
    }

    // Reset to defaults by recreating with defaults
    const defaults = new SiteContent()[section];
    content[section] = defaults;
    content.updatedBy = req.user.id;

    await content.save();

    return sendSuccess(res, { [section]: content[section] }, `${section} reset to defaults`, 200);
  } catch (error) {
    console.error('Error resetting section:', error);
    return sendError(res, 'Failed to reset section', 500, error);
  }
});

module.exports = router;
