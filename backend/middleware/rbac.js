const UserActivity = require('../models/UserActivity');

/**
 * Check if user has required permission(s)
 * @param {string|string[]} requiredPermissions - Single permission or array of permissions
 * @param {string} mode - 'any' (OR) or 'all' (AND) - default 'any'
 */
const requirePermission = (requiredPermissions, mode = 'any') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      const permissions = Array.isArray(requiredPermissions) ? requiredPermissions : [requiredPermissions];
      
      let hasPermission = false;
      
      // Check if user has the permission methods (new RBAC system)
      if (typeof req.user.hasAnyPermission === 'function') {
        if (mode === 'all') {
          hasPermission = req.user.hasAllPermissions(permissions);
        } else {
          hasPermission = req.user.hasAnyPermission(permissions);
        }
      } else {
        // Backward compatibility: admins have all permissions
        hasPermission = req.user.role === 'admin';
      }

      if (!hasPermission) {
        // Log denied access
        await UserActivity.logActivity({
          userId: req.user._id,
          email: req.user.email,
          action: 'permission_denied',
          resourceType: 'system',
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'failed',
          errorMessage: `Access denied. Required: ${permissions.join(', ')}`
        });

        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions',
          requiredPermissions: permissions
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        message: 'Permission verification failed'
      });
    }
  };
};

/**
 * Check if user has minimum role level
 * @param {number} minLevel - Minimum role level (10=customer, 20=viewer, 30=editor, 50=admin, 100=super_admin)
 */
const requireRoleLevel = (minLevel) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      const userLevel = req.user.roleRef?.level || (req.user.role === 'admin' ? 50 : 10);

      if (userLevel < minLevel) {
        await UserActivity.logActivity({
          userId: req.user._id,
          email: req.user.email,
          action: 'permission_denied',
          resourceType: 'system',
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'failed',
          errorMessage: `Insufficient role level. Required: ${minLevel}, Got: ${userLevel}`
        });

        return res.status(403).json({
          success: false,
          message: 'Insufficient role level'
        });
      }

      next();
    } catch (error) {
      console.error('Role level check error:', error);
      res.status(500).json({
        success: false,
        message: 'Role verification failed'
      });
    }
  };
};

/**
 * Middleware to log user activity
 */
const logUserActivity = (action, resourceType = null) => {
  return async (req, res, next) => {
    // Store original send method
    const originalSend = res.send;

    // Intercept res.send
    res.send = function(data) {
      const statusCode = res.statusCode;
      const isSuccess = statusCode >= 200 && statusCode < 300;

      // Log the activity
      if (req.user) {
        UserActivity.logActivity({
          userId: req.user._id,
          email: req.user.email,
          action,
          resourceType,
          resourceId: req.params.id,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: isSuccess ? 'success' : 'failed',
          changes: req.body
        }).catch(err => console.error('Failed to log activity:', err));
      }

      // Call the original send
      return originalSend.call(this, data);
    };

    next();
  };
};

/**
 * Middleware to update last activity timestamp
 */
const updateActivityTimestamp = async (req, res, next) => {
  if (req.user) {
    req.user.lastActivityAt = new Date();
    req.user.save().catch(err => console.error('Failed to update activity timestamp:', err));
  }
  next();
};

/**
 * Validate permission array against available permissions
 */
const validatePermissions = (permissions) => {
  const Role = require('../models/Role');
  const { AVAILABLE_PERMISSIONS } = require('../models/Role');
  
  return permissions.every(perm => AVAILABLE_PERMISSIONS.includes(perm));
};

module.exports = {
  requirePermission,
  requireRoleLevel,
  logUserActivity,
  updateActivityTimestamp,
  validatePermissions
};
