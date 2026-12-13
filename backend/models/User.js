const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    // Stored as a bcrypt hash, never returned by default
    password: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: ['CUSTOMER', 'BUSINESS'],
      default: 'CUSTOMER'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
