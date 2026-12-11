
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// JWT AUTHENTICATION MIDDLEWARE
const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Please login first.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id) {
      return res.status(401).json({
        message: 'Invalid user information in token.'
      });
    }

    req.user = decoded;
    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token.'
    });
  }
};

// REGISTER API
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Please fill in all registration fields.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    await newUser.save();

    return res.status(201).json({
      message: 'Registration successful!'
    });

  } catch (error) {
    console.error('Registration Error:', error);

    return res.status(500).json({
      message: 'Server error during registration.'
    });
  }
});

// LOGIN API
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Please enter your email and password.'
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d'
      }
    );

    return res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login Error:', error);

    return res.status(500).json({
      message: 'Server error during login.'
    });
  }
});

// GET USER PROFILE API
router.get('/profile', authenticateUser, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password -securityAnswer');

    if (!user) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      message: 'Profile retrieved successfully!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        securityQuestion: user.securityQuestion
      }
    });

  } catch (error) {
    console.error('Get Profile Error:', error);

    return res.status(500).json({
      message: 'Unable to retrieve profile.'
    });
  }
});

// UPDATE USER PROFILE API
router.put('/profile', authenticateUser, async (req, res) => {
  try {
    const { name, email } = req.body || {};

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: 'Please enter a valid name and email.'
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.toLowerCase().trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.'
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user.id }
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'This email address is already registered.'
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    user.name = normalizedName;
    user.email = normalizedEmail;

    await user.save();

    return res.status(200).json({
      message: 'Profile updated successfully!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Update Profile Error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This email address is already registered.'
      });
    }

    return res.status(500).json({
      message: 'Unable to update profile.'
    });
  }
});

// CHANGE PASSWORD API
router.put('/change-password', authenticateUser, async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body || {};

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string' ||
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: 'Please fill in all password fields.'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'New password must be at least 8 characters.'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: 'New password and confirm password do not match.'
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: 'Current password is incorrect.'
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        message: 'New password must be different from the current password.'
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    return res.status(200).json({
      message: 'Password changed successfully!'
    });

  } catch (error) {
    console.error('Change Password Error:', error);

    return res.status(500).json({
      message: 'Unable to change password.'
    });
  }
});

// SET OR UPDATE SECURITY QUESTION API
router.put('/security-question', authenticateUser, async (req, res) => {
  try {
    const securityQuestions = [
      'What is your childhood nickname?',
      'What is the name of your first school?',
      'What is your favorite food?',
      'What is the name of your best friend?',
      'What is your favorite movie?'
    ];

    const { securityQuestion, securityAnswer } = req.body || {};

    if (
      typeof securityQuestion !== 'string' ||
      typeof securityAnswer !== 'string' ||
      !securityAnswer.trim()
    ) {
      return res.status(400).json({
        message: 'Please select a question and enter an answer.'
      });
    }

    if (!securityQuestions.includes(securityQuestion)) {
      return res.status(400).json({
        message: 'Please select a valid security question.'
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    user.securityQuestion = securityQuestion;

    user.securityAnswer = await bcrypt.hash(
      securityAnswer.trim().toLowerCase(),
      10
    );

    await user.save();

    return res.status(200).json({
      message: 'Security question updated successfully!'
    });

  } catch (error) {
    console.error('Security Question Error:', error);

    return res.status(500).json({
      message: 'Unable to update security question.'
    });
  }
});

// FORGOT PASSWORD API
// Demonstration-only: email alone does not verify account ownership.
router.put('/forgot-password', async (req, res) => {
  try {
    const {
      email,
      newPassword,
      confirmPassword
    } = req.body || {};

    if (
      typeof email !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string' ||
      !email.trim() ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: 'Please fill in all fields.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'New password must be at least 8 characters.'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: 'New password and confirm password do not match.'
      });
    }

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user) {
      return res.status(404).json({
        message: 'No account found with this email address.'
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        message: 'New password must be different from the old password.'
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    return res.status(200).json({
      message: 'Password reset successfully! Please login with your new password.'
    });

  } catch (error) {
    console.error('Forgot Password Error:', error);

    return res.status(500).json({
      message: 'Unable to reset password.'
    });
  }
});

module.exports = router;
