
const express = require('express');
const jwt = require('jsonwebtoken');
const Resume = require('../models/Resume');

const router = express.Router();

// JWT Authentication Middleware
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

    req.user = decoded;

    if (!req.user.id) {
      return res.status(401).json({
        message: 'Invalid user information in token.'
      });
    }

    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token.'
    });
  }
};

// GET Resume History
router.get('/', authenticateUser, async (req, res) => {
  try {
    const resumeHistory = await Resume.find({
      userId: req.user.id
    })
      .select('-extractedText')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Resume history retrieved successfully!',
      totalResumes: resumeHistory.length,
      history: resumeHistory
    });

  } catch (error) {
    console.error('Resume History Error:', error);

    return res.status(500).json({
      message: 'Unable to retrieve resume history.'
    });
  }
});

// DELETE Individual Resume History
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const deletedResume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!deletedResume) {
      return res.status(404).json({
        message: 'Resume record not found or you are not authorized to delete it.'
      });
    }

    return res.status(200).json({
      message: 'Resume history deleted successfully!'
    });

  } catch (error) {
    console.error('Delete Resume Error:', error);

    return res.status(500).json({
      message: 'Unable to delete resume history.'
    });
  }
});

module.exports = router;
