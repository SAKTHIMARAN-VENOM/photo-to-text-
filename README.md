# Photo to Text Converter

A complete, standalone web application that converts any uploaded image into extracted text using Tesseract OCR, and optionally improves readability using the Ollama LLM.

## Features
- **Frontend**: Built with React (Vite) and Premium Vanilla CSS. Features a drag & drop uploader, dark mode, side-by-side comparison, and direct copy/download buttons.
- **Backend**: Built with Node.js and Express. Uses `multer` for image uploads, `tesseract.js` for OCR extraction, and `axios` to connect with a local Ollama instance for text cleanup.

## Requirements
- Node.js (v18+ recommended)
- [Ollama](https://ollama.com/) running locally (optional, but needed for text enhancement)
- Ollama `llama3` model installed (`ollama run llama3`)

## Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure you have the `.env` file in the root `photo-to-text-converter/` directory. Example:
   ```env
   PORT=5001
   OLLAMA_URL=http://localhost:11434/api/generate
   OLLAMA_MODEL=llama3
   ```
4. Start the backend server:
   ```bash
   node server.js
   ```
   The backend should now run on `http://localhost:5001`.

### 2. Frontend Setup
1. Open a second terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser to the URL provided by Vite (e.g., `http://localhost:5173`) and start converting images to text!

## Example API Response (`POST /extract-text`)
```json
{
  "raw_text": "Th1s is s0me meSsy ocr text extracted fr0m a l0w quality img.",
  "cleaned_text": "This is some messy OCR text extracted from a low-quality image."
}
```
