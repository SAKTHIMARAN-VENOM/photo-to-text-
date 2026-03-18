const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Tesseract = require('tesseract.js');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Set up multer for file uploads
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

app.post('/extract-text', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    // Validate file type
    const validMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validMimes.includes(req.file.mimetype)) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Unsupported file type. Please upload jpg, png, or webp.' });
    }

    // 1. OCR Extraction using Tesseract.js
    console.log('Starting OCR process...');
    const { data: { text: raw_text } } = await Tesseract.recognize(
      req.file.path,
      'eng',
      { logger: m => console.log(m) } // Log OCR progress to console
    );

    // Clean up uploaded image
    fs.unlinkSync(req.file.path);

    // 2. Text cleanup using Ollama
    let cleaned_text = "";
    const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434/api/generate';
    const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3';

    try {
      console.log('Sending raw OCR text to Ollama for cleanup...');
      const prompt = `Fix spelling issues, correct formatting, improve sentence structure, and remove OCR noise from the following extracted text. Output ONLY the improved text, without any conversational padding.\n\nExtracted Text:\n${raw_text}`;

      const response = await axios.post(OLLAMA_URL, {
        model: OLLAMA_MODEL,
        prompt: prompt,
        stream: false
      });
      
      cleaned_text = response.data.response.trim();
      console.log('Ollama cleanup completed.');
    } catch (ollamaError) {
      console.warn("Ollama API failed, returning raw text as fallback.", ollamaError.message);
      cleaned_text = "Ollama enhancement failed. Raw text:\n\n" + raw_text;
    }

    return res.json({
      raw_text,
      cleaned_text
    });
  } catch (error) {
    console.error('Error during text extraction:', error);
    res.status(500).json({ error: 'Internal server error during processing.' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
