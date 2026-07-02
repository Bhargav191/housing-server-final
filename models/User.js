const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
  },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: [
      'super_admin', // Controls entire platform
      'admin',       // Works under super admin, moderates listings
      'builder',     // Adds projects, large scale inventory
      'agent',       // Adds resale/rental properties, manages clients
      'owner',       // Posts own property, limited free listings
      'buyer'        // Searches, saves, contacts sellers
    ], 
    default: 'buyer' 
  },
  status: { type: String, enum: ['active', 'blocked', 'deleted'], default: 'active' },
  
  // Enterprise KYC and Verification
  isVerified: { type: Boolean, default: false }, // Email verification
  verificationToken: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  kycStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  documentUrl: { type: String }, // ID Proof for verification
  
  // Profile Details
  avatar: { type: String },
  phone: { type: String },
  companyName: { type: String }, // For Agents/Builders
  
  // Relations
  properties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  savedProperties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
