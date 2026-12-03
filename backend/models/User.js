const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['seeker', 'employer', 'admin'],
      default: 'seeker',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Job Seeker profile fields
    phone: { type: String, default: '' },
    skills: { type: String, default: '' },
    education: { type: String, default: '' },
    experience: { type: String, default: 'Entry Level / First Job' },
    bio: { type: String, default: '' },
    // Employer profile fields
    companyName: { type: String, default: '' },
    companyDescription: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
