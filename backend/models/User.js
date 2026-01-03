const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email'
      ]
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false // Don't return password by default
    },
    phone: {
      type: String,
      default: ''
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      description: 'Legacy role field - use roleRef for new role-based access'
    },
    roleRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Role',
      description: 'Reference to Role document for RBAC'
    },
    permissions: {
      type: [String],
      default: [],
      description: 'Direct permissions (cached from role for performance)'
    },
    lastLoginAt: {
      type: Date,
      description: 'Track last login for activity monitoring'
    },
    lastActivityAt: {
      type: Date,
      description: 'Track last any activity'
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
      }
    ],
    isActive: {
      type: Boolean,
      default: true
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

// Hash password before saving
userSchema.pre('save', async function () {
  // Skip if password is not modified
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcryptjs.genSalt(10);
  this.password = await bcryptjs.hash(this.password, salt);
});

// Method to compare passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.password);
};

// Method to check if user has a specific permission
userSchema.methods.hasPermission = function(permission) {
  if (this.role === 'admin' && this.roleRef?.level >= 50) {
    return true; // Legacy admin check
  }
  return this.permissions && this.permissions.includes(permission);
};

// Method to check if user has any of the given permissions
userSchema.methods.hasAnyPermission = function(permissions) {
  if (this.role === 'admin' && this.roleRef?.level >= 50) {
    return true;
  }
  return permissions.some(perm => this.permissions && this.permissions.includes(perm));
};

// Method to check if user has all of the given permissions
userSchema.methods.hasAllPermissions = function(permissions) {
  if (this.role === 'admin' && this.roleRef?.level >= 50) {
    return true;
  }
  return permissions.every(perm => this.permissions && this.permissions.includes(perm));
};

// Method to sync permissions from role
userSchema.methods.syncPermissionsFromRole = async function() {
  if (this.roleRef) {
    const Role = mongoose.model('Role');
    const roleDoc = await Role.findById(this.roleRef);
    if (roleDoc) {
      this.permissions = roleDoc.permissions;
      return this.save();
    }
  }
};

module.exports = mongoose.model('User', userSchema);
