const express = require('express');
const router = express.Router();
const Role = require('../models/Role');
const User = require('../models/User');
const UserActivity = require('../models/UserActivity');
const { verifyToken } = require('../middleware/auth');
const { requirePermission, requireRoleLevel, logUserActivity } = require('../middleware/rbac');
const { sendSuccess, sendError, sendValidationError } = require('../utils/responseHandler');

// ===== ROLE MANAGEMENT ENDPOINTS =====

// Get all roles
router.get('/roles', verifyToken, requirePermission('settings.view'), async (req, res) => {
  try {
    const { active = true } = req.query;
    
    let query = {};
    if (active !== 'all') {
      query.active = active === 'true';
    }

    const roles = await Role.find(query)
      .sort({ level: -1 })
      .lean();

    sendSuccess(res, roles, 'Roles retrieved successfully');
  } catch (error) {
    console.error('Get roles error:', error);
    sendError(res, 'Failed to retrieve roles', 500, error);
  }
});

// Get single role with permission details
router.get('/roles/:roleId', verifyToken, requirePermission('settings.view'), async (req, res) => {
  try {
    const role = await Role.findById(req.params.roleId);

    if (!role) {
      return sendError(res, 'Role not found', 404);
    }

    sendSuccess(res, role, 'Role retrieved successfully');
  } catch (error) {
    console.error('Get role error:', error);
    sendError(res, 'Failed to retrieve role', 500, error);
  }
});

// Create custom role
router.post('/roles', verifyToken, requirePermission('settings.manage_permissions'), logUserActivity('create', 'role'), async (req, res) => {
  try {
    const { name, displayName, description, level, permissions } = req.body;

    if (!name || !displayName || !level) {
      return sendError(res, 'Name, displayName, and level are required', 400);
    }

    // Validate that level is not system level
    if (level >= 50) {
      return sendError(res, 'Cannot create roles at system level (50+)', 400);
    }

    // Validate permissions
    const { AVAILABLE_PERMISSIONS } = require('../models/Role');
    const invalidPerms = permissions?.filter(p => !AVAILABLE_PERMISSIONS.includes(p)) || [];
    if (invalidPerms.length > 0) {
      return sendError(res, `Invalid permissions: ${invalidPerms.join(', ')}`, 400);
    }

    const role = await Role.create({
      name,
      displayName,
      description,
      level,
      permissions: permissions || [],
      isSystem: false
    });

    // Log activity
    await UserActivity.logActivity({
      userId: req.user._id,
      email: req.user.email,
      action: 'create',
      resourceType: 'role',
      resourceId: role._id,
      resourceName: role.displayName,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    sendSuccess(res, role, 'Role created successfully', 201);
  } catch (error) {
    console.error('Create role error:', error);
    if (error.code === 11000) {
      return sendError(res, 'Role name already exists', 400);
    }
    sendError(res, 'Failed to create role', 500, error);
  }
});

// Update role (cannot modify system roles, only permissions)
router.put('/roles/:roleId', verifyToken, requirePermission('settings.manage_permissions'), logUserActivity('update', 'role'), async (req, res) => {
  try {
    const { displayName, description, permissions, active } = req.body;
    const role = await Role.findById(req.params.roleId);

    if (!role) {
      return sendError(res, 'Role not found', 404);
    }

    // Cannot modify core system roles
    if (role.isSystem && role.level >= 50) {
      return sendError(res, 'Cannot modify system roles', 400);
    }

    // Validate permissions if provided
    if (permissions) {
      const { AVAILABLE_PERMISSIONS } = require('../models/Role');
      const invalidPerms = permissions.filter(p => !AVAILABLE_PERMISSIONS.includes(p));
      if (invalidPerms.length > 0) {
        return sendError(res, `Invalid permissions: ${invalidPerms.join(', ')}`, 400);
      }
    }

    // Update fields
    if (displayName) role.displayName = displayName;
    if (description !== undefined) role.description = description;
    if (permissions) role.permissions = permissions;
    if (active !== undefined) role.active = active;

    await role.save();

    // Sync permissions for all users with this role
    await User.updateMany(
      { roleRef: role._id },
      { permissions: role.permissions }
    );

    // Log activity
    await UserActivity.logActivity({
      userId: req.user._id,
      email: req.user.email,
      action: 'update',
      resourceType: 'role',
      resourceId: role._id,
      resourceName: role.displayName,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    sendSuccess(res, role, 'Role updated successfully');
  } catch (error) {
    console.error('Update role error:', error);
    sendError(res, 'Failed to update role', 500, error);
  }
});

// Delete custom role (cannot delete system roles)
router.delete('/roles/:roleId', verifyToken, requirePermission('settings.manage_permissions'), logUserActivity('delete', 'role'), async (req, res) => {
  try {
    const role = await Role.findById(req.params.roleId);

    if (!role) {
      return sendError(res, 'Role not found', 404);
    }

    if (role.isSystem) {
      return sendError(res, 'Cannot delete system roles', 400);
    }

    // Check if any users have this role
    const userCount = await User.countDocuments({ roleRef: role._id });
    if (userCount > 0) {
      return sendError(res, `Cannot delete role with ${userCount} assigned users`, 400);
    }

    await Role.findByIdAndDelete(req.params.roleId);

    // Log activity
    await UserActivity.logActivity({
      userId: req.user._id,
      email: req.user.email,
      action: 'delete',
      resourceType: 'role',
      resourceId: req.params.roleId,
      resourceName: role.displayName,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    sendSuccess(res, { id: role._id }, 'Role deleted successfully');
  } catch (error) {
    console.error('Delete role error:', error);
    sendError(res, 'Failed to delete role', 500, error);
  }
});

// ===== USER ROLE MANAGEMENT =====

// Assign role to user
router.post('/users/:userId/roles', verifyToken, requirePermission('users.manage_roles'), async (req, res) => {
  try {
    const { roleId } = req.body;

    if (!roleId) {
      return sendError(res, 'roleId is required', 400);
    }

    const user = await User.findById(req.params.userId);
    const role = await Role.findById(roleId);

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    if (!role) {
      return sendError(res, 'Role not found', 404);
    }

    // Cannot assign role higher than requester's level
    const requesterLevel = req.user.roleRef?.level || (req.user.role === 'admin' ? 50 : 10);
    if (role.level >= requesterLevel) {
      return sendError(res, 'Cannot assign role at or above your level', 403);
    }

    user.roleRef = role._id;
    user.permissions = role.permissions;
    await user.save();

    // Log activity
    await UserActivity.logActivity({
      userId: req.user._id,
      email: req.user.email,
      action: 'role_change',
      resourceType: 'user',
      resourceId: user._id,
      resourceName: user.email,
      changes: { roleName: role.name },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    sendSuccess(res, { user, role }, 'Role assigned successfully');
  } catch (error) {
    console.error('Assign role error:', error);
    sendError(res, 'Failed to assign role', 500, error);
  }
});

// Get user's current role and permissions
router.get('/users/:userId/roles', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate('roleRef');

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    sendSuccess(res, {
      userId: user._id,
      email: user.email,
      role: user.roleRef,
      permissions: user.permissions,
      legacyRole: user.role
    }, 'User role retrieved successfully');
  } catch (error) {
    console.error('Get user role error:', error);
    sendError(res, 'Failed to retrieve user role', 500, error);
  }
});

// ===== ACTIVITY LOG ENDPOINTS =====

// Get activity log
router.get('/activity-log', verifyToken, requirePermission('settings.view'), async (req, res) => {
  try {
    const { userId, action, resourceType, page = 1, limit = 50 } = req.query;
    
    let query = {};
    if (userId) query.userId = userId;
    if (action) query.action = action;
    if (resourceType) query.resourceType = resourceType;

    const skip = (page - 1) * limit;
    const activities = await UserActivity.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await UserActivity.countDocuments(query);

    const response = {
      success: true,
      message: 'Activity log retrieved',
      data: activities,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      meta: {
        requestId: res.locals.requestId,
        processingTime: `${Date.now() - res.locals.startTime}ms`,
        timestamp: new Date().toISOString()
      }
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error('Get activity log error:', error);
    sendError(res, 'Failed to retrieve activity log', 500, error);
  }
});

// Get user's activity log
router.get('/users/:userId/activity', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    
    // Can only view own activity unless have permission to view all
    if (req.user._id.toString() !== req.params.userId && !req.user.hasPermission('users.view_activity')) {
      return sendError(res, 'Cannot view other user activities', 403);
    }

    const skip = (page - 1) * limit;
    const activities = await UserActivity.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await UserActivity.countDocuments({ userId: req.params.userId });

    const response = {
      success: true,
      message: 'User activity retrieved',
      data: activities,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      meta: {
        requestId: res.locals.requestId,
        processingTime: `${Date.now() - res.locals.startTime}ms`,
        timestamp: new Date().toISOString()
      }
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error('Get user activity error:', error);
    sendError(res, 'Failed to retrieve user activity', 500, error);
  }
});

// Get available permissions
router.get('/permissions', verifyToken, requirePermission('settings.view'), async (req, res) => {
  try {
    const { AVAILABLE_PERMISSIONS } = require('../models/Role');

    // Group permissions by category
    const grouped = {};
    AVAILABLE_PERMISSIONS.forEach(perm => {
      const [category] = perm.split('.');
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(perm);
    });

    sendSuccess(res, { all: AVAILABLE_PERMISSIONS, grouped }, 'Permissions retrieved successfully');
  } catch (error) {
    console.error('Get permissions error:', error);
    sendError(res, 'Failed to retrieve permissions', 500, error);
  }
});

module.exports = router;
