
const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    filename: {
      type: String,
      required: true
    },

    originalName: {
      type: String,
      required: true
    },

    extractedText: {
      type: String,
      required: true
    },

    extractedSkills: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },

    resumeScore: {
      type: Number,
      required: true
    },

    scoreBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },

    analysis: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },

    jobRecommendations: {
      type: Array,
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Resume', resumeSchema);
