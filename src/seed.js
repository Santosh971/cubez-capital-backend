import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from './models/Admin.js';

// Load environment variables
dotenv.config();

const createInitialAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Check if admin already exists
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@cubezcapital.com';
    const existingAdmin = await Admin.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log('Admin already exists:');
      console.log(`  Email: ${existingAdmin.email}`);
      console.log(`  Role: ${existingAdmin.role}`);
      process.exit(0);
    }

    // Create initial admin
    const adminData = {
      name: 'Super Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'superadmin',
      isActive: true
    };

    const admin = await Admin.create(adminData);

    console.log('Initial admin created successfully:');
    console.log(`  ID: ${admin._id}`);
    console.log(`  Name: ${admin.name}`);
    console.log(`  Email: ${admin.email}`);
    console.log(`  Role: ${admin.role}`);

    process.exit(0);
  } catch (error) {
    console.error('Error creating initial admin:', error.message);
    process.exit(1);
  }
};

// Run the seed function
createInitialAdmin();