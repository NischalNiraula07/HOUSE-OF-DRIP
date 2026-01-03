const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load environment variables
dotenv.config();

const updateAdminPassword = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hod_website';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected');

    // Hash the new password
    const newPassword = 'nischal123';
    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    // Update admin user
    const result = await User.findOneAndUpdate(
      { email: 'admin@hod.com' },
      { password: hashedPassword },
      { new: true }
    );

    if (result) {
      console.log('✅ Admin password updated successfully!');
      console.log(`📧 Email: ${result.email}`);
      console.log(`🔐 New password: ${newPassword}`);
    } else {
      console.log('❌ Admin user not found');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

updateAdminPassword();
