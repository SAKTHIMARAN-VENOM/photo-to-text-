import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  Upload, 
  Image as ImageIcon, 
  Moon, 
  Sun, 
  Copy, 
  Download, 
  Wand2, 
  CheckCircle2, 
  AlertCircle,
  Loader2
} from 'lucide-react';

function App() {
  const [theme, setTheme] = useState('light');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [rawText, setRawText] = useState('');
  const [cleanedText, setCleanedText] = useState('');
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [copiedClean, setCopiedClean] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles?.length > 0) {
      handleFileSelection(droppedFiles[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files?.length > 0) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (selectedFile) => {
    setError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Unsupported file format. Please upload JPG, PNG, or WebP.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size too large. Maximum 10MB allowed.');
      return;
    }
    
    setFile(selectedFile);
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
    
    setRawText('');
    setCleanedText('');
  };

  const handleConvert = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await axios.post('http://localhost:5001/extract-text', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setRawText(response.data.raw_text);
      setCleanedText(response.data.cleaned_text);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to extract text from the image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (type === 'raw') {
      setCopiedRaw(true);
      setTimeout(() => setCopiedRaw(false), 2000);
    } else {
      setCopiedClean(true);
      setTimeout(() => setCopiedClean(false), 2000);
    }
  };

  const handleDownload = (text, filename) => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Photo<span style={{ color: 'var(--text-main)', opacity: 0.5 }}>2</span>Text</h1>
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle themes">
          {theme === 'light' ? <Moon size={24} /> : <Sun size={24} />}
        </button>
      </header>

      <main className="main-content">
        <section className="upload-section">
          <div 
            className={`dropzone ${isDragging ? 'active' : ''} ${preview ? 'has-image' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/jpeg, image/png, image/webp" 
              style={{ display: 'none' }}
            />
            
            {preview ? (
              <>
                <img src={preview} alt="Upload preview" className="image-preview" />
                <div className="image-overlay">
                  <span>Click or drag to change image</span>
                </div>
              </>
            ) : (
              <>
                <Upload className="upload-icon" />
                <p>Drag & Drop your image here</p>
                <span>or click to browse from your computer</span>
              </>
            )}
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <button 
            className="btn" 
            onClick={handleConvert} 
            disabled={!file || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="spinner" size={24} />
                Processing (this may take a minute)...
              </>
            ) : (
              <>
                <Wand2 size={24} />
                Convert to Text
              </>
            )}
          </button>
        </section>

        <section className="results-section">
          {/* Enhanced Text Card */}
          <div className="result-card">
            <div className="result-header">
              <h3><Wand2 size={20} color="var(--primary)" /> Enhanced Readability</h3>
              <div className="actions">
                <button 
                  className="icon-btn" 
                  onClick={() => handleCopy(cleanedText, 'clean')}
                  title="Copy to clipboard"
                  disabled={!cleanedText}
                >
                  {copiedClean ? <CheckCircle2 size={18} color="var(--success)" /> : <Copy size={18} />}
                </button>
                <button 
                  className="icon-btn"
                  onClick={() => handleDownload(cleanedText, 'enhanced_text.txt')}
                  title="Download as .txt"
                  disabled={!cleanedText}
                >
                  <Download size={18} />
                </button>
              </div>
            </div>
            
            {isLoading ? (
              <div className="loading-container">
                <Loader2 className="spinner" size={32} />
                <p>AI is analyzing your text...</p>
              </div>
            ) : (
              <div className={`text-content ${!cleanedText ? 'empty' : ''}`}>
                {cleanedText || 'Extracted and enhanced text will appear here.'}
              </div>
            )}
          </div>

          {/* Raw Text Card */}
          <div className="result-card" style={{ flex: 0.6, opacity: 0.9 }}>
            <div className="result-header">
              <h3><ImageIcon size={18} /> Raw Extraction</h3>
              <div className="actions">
                <button 
                  className="icon-btn" 
                  onClick={() => handleCopy(rawText, 'raw')}
                  title="Copy to clipboard"
                  disabled={!rawText}
                >
                  {copiedRaw ? <CheckCircle2 size={16} color="var(--success)" /> : <Copy size={16} />}
                </button>
              </div>
            </div>
            
            {isLoading ? (
              <div className="loading-container" style={{ padding: '1rem' }}>
                <p>Extracting pixels...</p>
              </div>
            ) : (
              <div className={`text-content ${!rawText ? 'empty' : ''}`} style={{ fontSize: '0.9rem', minHeight: '100px' }}>
                {rawText || 'Raw OCR output.'}
              </div>
            )}
          </div>

        </section>
      </main>
    </div>
  );
}

export default App;
