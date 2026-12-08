// Update admin password for development
const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
const User = require('./models/User');
const Role = require('./models/Role');

const updateAdminPassword = async () => {
  const useInMemoryDB = process.env.USE_MEMORY_DB === 'true' || process.env.NODE_ENV === 'test';
  let mongoServer;

  try {
    let mongoURI = 'mongodb://localhost:27017/hod_website';

    if (useInMemoryDB) {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      mongoURI = mongoServer.getUri();
      console.log('📦 Using MongoDB Memory Server for development');
    }

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 30000,
    });
    console.log('✅ MongoDB connected');

    // Ensure roles exist
    await Role.seedDefaultRoles();

    // Hash the new password
    const newPassword = 'admin123';
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(newPassword, salt);

    // Get admin role
    const adminRole = await Role.findOne({ name: 'admin' });

    // Update or create admin user
    const result = await User.findOneAndUpdate(
      { email: 'admin@hod.com' },
      {
        name: 'Admin User',
        email: 'admin@hod.com',
        password: hashedPassword,
        role: 'admin',
        roleRef: adminRole?._id,
        permissions: adminRole?.permissions || [],
        isActive: true
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (result) {
      console.log('✅ Admin user ready!');
      console.log(`📧 Email: ${result.email}`);
      console.log(`🔐 Password: ${newPassword}`);
      console.log(`👑 Role: ${result.role}`);
    }

    if (mongoServer) {
      await mongoServer.stop();
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (mongoServer) await mongoServer.stop();
    await mongoose.disconnect();
    process.exit(1);
  }
};

updateAdminPassword();