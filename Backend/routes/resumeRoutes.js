
const express = require('express');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs/promises');
const Resume = require('../models/Resume');

const { PDFParse } = require('pdf-parse');
const { createWorker } = require('tesseract.js');

const {
  createCanvas,
  DOMMatrix,
  ImageData,
  Path2D
} = require('@napi-rs/canvas');

// Import resume analysis features
const extractSkills = require('../utils/skillExtractor');
const calculateResumeScore = require('../utils/resumeScorer');
const analyzeResume = require('../utils/resumeAnalyzer');
const matchJobs = require('../utils/jobMatcher');

const router = express.Router();

// Canvas support for PDF.js
globalThis.DOMMatrix = globalThis.DOMMatrix || DOMMatrix;
globalThis.ImageData = globalThis.ImageData || ImageData;
globalThis.Path2D = globalThis.Path2D || Path2D;

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },

  filename: (req, file, cb) => {
    const uniqueName =
      crypto.randomBytes(16).toString('hex') + '.pdf';

    cb(null, uniqueName);
  }
});

// PDF file validation
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (file.mimetype === 'application/pdf' && extension === '.pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

// JWT authentication middleware
const authenticateUser = (req, res, next) => {
  console.log('RESUME UPLOAD REQUEST RECEIVED');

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
      message: 'Invalid or expired token. Please login again.'
    });
  }
};

// Resume upload route
router.post(
  '/upload',

  authenticateUser,

  upload.single('resume'),

  async (req, res) => {

    if (!req.file) {
      return res.status(400).json({
        message: 'Please upload a PDF resume.'
      });
    }

    let parser;
    let worker;
    let pdf;

    try {
      console.log('Resume file received:', req.file.originalname);

      // Read uploaded PDF
      const pdfBuffer = await fs.readFile(req.file.path);

      // First, extract normal PDF text
      parser = new PDFParse({ data: pdfBuffer });

      const result = await parser.getText();
      let extractedText = result.text.trim();

      await parser.destroy();
      parser = null;

      // Use OCR if PDF contains little or no text
      if (extractedText.length < 50) {

        console.log('Scanned PDF detected. Starting OCR...');

        // Import PDF.js
        const pdfjsLib = await import(
          'pdfjs-dist/legacy/build/pdf.mjs'
        );

        pdf = await pdfjsLib.getDocument({
          data: new Uint8Array(pdfBuffer),
          standardFontDataUrl: path.join(
            __dirname,
            '../node_modules/pdfjs-dist/standard_fonts/'
          ).replace(/\\/g, '/') + '/',
          useSystemFonts: true
        }).promise;

        // Maximum 10 pages
        if (pdf.numPages > 10) {
          return res.status(400).json({
            message: 'Resume PDF must contain no more than 10 pages.'
          });
        }

        // Create OCR worker
        worker = await createWorker('eng');

        let ocrText = '';

        // Process each PDF page
        for (
          let pageNumber = 1;
          pageNumber <= pdf.numPages;
          pageNumber++
        ) {

          console.log(`Processing page ${pageNumber}...`);

          const page = await pdf.getPage(pageNumber);

          const viewport = page.getViewport({
            scale: 2
          });

          const canvas = createCanvas(
            Math.ceil(viewport.width),
            Math.ceil(viewport.height)
          );

          const context = canvas.getContext('2d');

          await page.render({
            canvasContext: context,
            viewport: viewport
          }).promise;

          const imageBuffer = canvas.toBuffer('image/png');

          const ocrResult = await worker.recognize(imageBuffer);

          ocrText += ocrResult.data.text + '\n';

          page.cleanup();
        }

        extractedText = ocrText.trim();
      }

      // Check extracted text
      if (!extractedText) {
        return res.status(400).json({
          message: 'No readable text found in this PDF.'
        });
      }

      console.log('Resume text extracted successfully!');

      // -----------------------------------
      // RESUME ANALYSIS
      // -----------------------------------

      // 1. Extract skills
      const extractedSkills = extractSkills(extractedText);

      console.log('Skills extracted successfully!');

      // 2. Calculate resume score
      const scoreResult = calculateResumeScore(
        extractedText,
        extractedSkills
      );

      console.log('Resume score calculated:', scoreResult.totalScore);

      // 3. Analyze resume
      const analysis = analyzeResume(
        extractedText,
        extractedSkills,
        scoreResult
      );

      console.log('Resume analysis completed!');

      // 4. Recommend jobs
      const jobRecommendations = matchJobs(extractedSkills);

      console.log('Job recommendations generated!');

      // -----------------------------------
      // SAVE RESUME ANALYSIS IN MONGODB
      // -----------------------------------

      const savedResume = await Resume.create({
        userId: req.user.id,
        filename: req.file.filename,
        originalName: req.file.originalname,
        extractedText: extractedText,
        extractedSkills: extractedSkills,
        resumeScore: scoreResult.totalScore,
        scoreBreakdown: scoreResult.breakdown,
        analysis: analysis,
        jobRecommendations: jobRecommendations
      });

      console.log('Resume analysis saved in MongoDB!');
      console.log('Saved Resume ID:', savedResume._id);

      // -----------------------------------
      // SEND RESULT TO FRONTEND
      // -----------------------------------

      return res.status(200).json({
        message: 'Resume uploaded, analyzed, and saved successfully!',

        analysisId: savedResume._id,

        filename: req.file.filename,

        extractedText: extractedText,

        extractedSkills: extractedSkills,

        resumeScore: scoreResult.totalScore,

        scoreBreakdown: scoreResult.breakdown,

        analysis: analysis,

        jobRecommendations: jobRecommendations
      });

    } catch (error) {

      console.error('Resume Analysis Error:', error);

      return res.status(500).json({
        message: 'Unable to process this resume. Please try another PDF.'
      });

    } finally {

      if (parser) {
        await parser.destroy().catch(() => {});
      }

      if (worker) {
        await worker.terminate().catch(() => {});
      }

      if (pdf) {
        await pdf.destroy().catch(() => {});
      }
    }
  }
);

// Handle upload errors
router.use((error, req, res, next) => {

  console.error('Upload Error:', error);

  if (error instanceof multer.MulterError) {

    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'File size must not exceed 5 MB.'
      });
    }

    return res.status(400).json({
      message: error.message
    });
  }

  return res.status(400).json({
    message: error.message || 'Resume upload failed.'
  });
});

module.exports = router;
