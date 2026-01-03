const mongoose = require('mongoose');

// Define all available permissions in the system
const AVAILABLE_PERMISSIONS = [
  // Product permissions
  'products.read',
  'products.create',
  'products.update',
  'products.delete',
  'products.publish',
  'products.view_drafts',
  'products.view_revisions',
  'products.restore_revisions',
  'products.bulk_import',
  
  // Category permissions
  'categories.read',
  'categories.create',
  'categories.update',
  'categories.delete',
  'categories.reorder',
  
  // Order permissions
  'orders.read',
  'orders.create',
  'orders.update',
  'orders.delete',
  'orders.view_all',
  'orders.export',
  
  // User/Admin permissions
  'users.read',
  'users.create',
  'users.update',
  'users.delete',
  'users.manage_roles',
  'users.view_activity',
  
  // Content permissions
  'content.read',
  'content.update',
  'content.publish',
  
  // Analytics permissions
  'analytics.view',
  'analytics.export',
  
  // Settings permissions
  'settings.view',
  'settings.update',
  'settings.manage_permissions'
];

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Role name is required'],
      unique: true,
      trim: true,
      enum: ['super_admin', 'admin', 'editor', 'viewer', 'customer'],
      description: 'Predefined role names with hierarchy'
    },
    displayName: {
      type: String,
      required: true,
      description: 'Human-readable role name (e.g., "Super Administrator")'
    },
    description: {
      type: String,
      description: 'Description of what this role can do'
    },
    level: {
      type: Number,
      required: true,
      index: true,
      description: 'Role hierarchy level (higher = more permissions). super_admin=100, admin=50, editor=30, viewer=20, customer=10'
    },
    permissions: {
      type: [String],
      enum: AVAILABLE_PERMISSIONS,
      default: [],
      description: 'Array of permission strings this role has'
    },
    isSystem: {
      type: Boolean,
      default: true,
      description: 'System roles cannot be deleted but can be modified'
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
      description: 'Whether this role is available for assignment'
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Index for efficient permission lookups
roleSchema.index({ name: 1, active: 1 });
roleSchema.index({ level: -1 });

// Method to check if role has a specific permission
roleSchema.methods.hasPermission = function(permission) {
  return this.permissions.includes(permission);
};

// Method to check if role has any of the given permissions
roleSchema.methods.hasAnyPermission = function(permissions) {
  return permissions.some(perm => this.permissions.includes(perm));
};

// Method to check if role has all of the given permissions
roleSchema.methods.hasAllPermissions = function(permissions) {
  return permissions.every(perm => this.permissions.includes(perm));
};

// Static method to get default permissions for a role level
roleSchema.statics.getDefaultPermissions = function(level) {
  const permissionsMap = {
    100: AVAILABLE_PERMISSIONS, // super_admin gets all
    50: [ // admin gets most but not user/settings management
      ...AVAILABLE_PERMISSIONS.filter(p => !['users.manage_roles', 'settings.manage_permissions'].includes(p))
    ],
    30: [ // editor can manage products and content
      'products.read', 'products.create', 'products.update', 'products.delete',
      'products.publish', 'products.bulk_import', 'products.view_revisions',
      'categories.read', 'categories.create', 'categories.update',
      'content.read', 'content.update', 'content.publish',
      'orders.read', 'orders.view_all'
    ],
    20: [ // viewer can only read
      'products.read', 'categories.read', 'orders.read', 'content.read', 'analytics.view'
    ],
    10: [] // customer has no admin permissions
  };
  
  return permissionsMap[level] || [];
};

// Static method to seed default roles
roleSchema.statics.seedDefaultRoles = async function() {
  const defaultRoles = [
    {
      name: 'super_admin',
      displayName: 'Super Administrator',
      description: 'Full system access, can manage all resources and permissions',
      level: 100,
      isSystem: true
    },
    {
      name: 'admin',
      displayName: 'Administrator',
      description: 'Can manage products, orders, content, and users (except role management)',
      level: 50,
      isSystem: true
    },
    {
      name: 'editor',
      displayName: 'Content Editor',
      description: 'Can create and manage products, categories, and content',
      level: 30,
      isSystem: true
    },
    {
      name: 'viewer',
      displayName: 'Viewer',
      description: 'Read-only access to products, orders, and analytics',
      level: 20,
      isSystem: true
    },
    {
      name: 'customer',
      displayName: 'Customer',
      description: 'Regular customer with no admin access',
      level: 10,
      isSystem: true
    }
  ];

  for (const roleData of defaultRoles) {
    const existingRole = await this.findOne({ name: roleData.name });
    if (!existingRole) {
      const permissions = this.getDefaultPermissions(roleData.level);
      await this.create({
        ...roleData,
        permissions
      });
    }
  }
};

module.exports = mongoose.model('Role', roleSchema);
module.exports.AVAILABLE_PERMISSIONS = AVAILABLE_PERMISSIONS;
