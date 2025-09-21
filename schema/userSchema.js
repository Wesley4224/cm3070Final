const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Define user schema
const userSchema = new mongoose.Schema({
  displayName: {
    type: String,
    required: [true, 'A user must have a display name'],
    maxLength: 30,
  },
  legalName: {
    type: String,
  },
  professionalName: {
    type: String,
  },
  onlineName: {
    type: String,
  },
  nickName: {
    type: String,
  },
  culturalNames: {
    icelandic: String,
    latin: String,
    thai: String,
    arabic: String,
    indian: String,
  },
  bio: {
    type: String,
    maxLength: 300,
  },
  icon: {
    type: String,
    required: [true, 'You must have an icon'],
  },
  email: {
    type: String,
    required: [true, 'You must have an email'],
    lowercase: true,
    validate: [validator.isEmail],
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  password: {
    type: String,
    required: [true, 'You must have a password'],
    select: false,
  },
  passwordConfirm: {
    type: String,
    validate: {
      validator: function (a) {
        return a === this.password;
      },
      message: 'Passwords do not match',
    },
  },
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
});

// Use bcrypt to encrypt password to safely store in the database
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  this.passwordConfirm = undefined;

  next();
});

// Updates passwordChangedAt value in database if the password was modified
userSchema.pre('save', function (next) {
  if (!this.isModified('password') || this.isNew) return next();

  this.passwordChangedAt = Date.now() - 1000;
  next();
});

// Check if the password matched with the password in the database
userSchema.methods.matchingPassword = async function (inputPass, userPass) {
  return await bcrypt.compare(inputPass, userPass);
};

// Check if password was changed after the JWT token was issued
userSchema.methods.didPasswordChange = function (jwtTimeStamp) {
  if (this.passwordChangedAt) {
    const changeTime = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
    return jwtTimeStamp < changeTime;
  }
  return false;
};

// Create password reset token
userSchema.methods.createPasswordResetToken = function () {
  const resetValue = crypto.randomBytes(32).toString('hex');

  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetValue)
    .digest('hex');

  // Reset will only be valid for 10 mins
  this.passwordResetExpires = Date.now() + 600000;

  return resetValue;
};

// Create database
const User = mongoose.model('User', userSchema);

module.exports = User;
